import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listInvoices, login, saveInvoice, signOut } from '../../src/lib/ownerStore';
import type { OwnerInvoice } from '../../src/types';

const invoice = (over: Partial<OwnerInvoice> = {}) =>
  ({ id: 'INV-OWN-2027-001', clientName: 'Test', lineItems: [], totalAmount: 100, ...over }) as OwnerInvoice;

/** A stand-in for the owner function: `save` replaces, `import` keeps what is already there, as the real one does. */
const server = () => {
  const rows = new Map<string, OwnerInvoice>();
  const state = { rows, down: false, expired: false };
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
    if (state.down) throw new TypeError('Failed to fetch');
    const b = JSON.parse(String(init.body));
    const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
    if (b.action === 'login') { state.expired = false; return reply({ token: 't' }); }
    if (state.expired) return reply({ error: 'unauthorized' }, 401);
    if (b.action === 'save') rows.set(b.invoice.id, b.invoice);
    if (b.action === 'import') for (const i of b.invoices) if (!rows.has(i.id)) rows.set(i.id, i);
    return reply({ invoices: [...rows.values()], imported: 0 });
  }));
  return state;
};

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('an invoice the server has not received', () => {
  it('edited as the session expired: the edit is uploaded at the next sign-in', async () => {
    const s = server();
    await login('x');
    await saveInvoice(invoice());
    s.expired = true;
    await expect(saveInvoice(invoice({ totalAmount: 250 }))).rejects.toThrow('unauthorized');
    await login('x');
    expect(s.rows.get('INV-OWN-2027-001')?.totalAmount).toBe(250);
  });

  it('survives locking the portal, and is uploaded at the next sign-in', async () => {
    const s = server();
    await login('x');
    s.down = true;
    expect(await saveInvoice(invoice())).toEqual({ offline: true });
    signOut();
    s.down = false;
    await login('x');
    expect(s.rows.size).toBe(1);
    expect(localStorage.length).toBe(0);
  });

  it('shows while offline and is uploaded as soon as the server answers', async () => {
    const s = server();
    await login('x');
    s.down = true;
    await saveInvoice(invoice());
    expect((await listInvoices()).invoices).toHaveLength(1);
    s.down = false;
    expect(await listInvoices()).toMatchObject({ offline: false, invoices: [{ id: 'INV-OWN-2027-001' }] });
  });
});
