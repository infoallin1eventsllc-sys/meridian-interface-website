import React, { useState, useEffect, useRef } from 'react';
import { OwnerInvoice, InvoiceLineItem } from '../types';
import { ClientExplainers, CopyExplainerButton } from './ClientExplainers';
import {
  CLIENT_EXPLAINERS,
  explainerById,
  explainerForDescription,
  type ClientExplainer,
} from '../data/clientExplainers';
import { PORTFOLIO, SERVICES } from '../data/mockData';
import { CampaignLinks } from './CampaignLinks';
import { SystemHealth } from './SystemHealth';
import { MarketingQueue } from './MarketingQueue';
import { SavedListInbox } from './SavedListInbox';
import type { InboxLead } from '../lib/inbox';
import { TechStack } from './TechStack';
import {
  fetchCatalogue,
  EMPTY_CATALOGUE,
  type PricingCatalogue,
  type PricingPreset,
  type BundledPackage,
  type LogoPricingTier,
  type WebPricingScope,
} from '../lib/catalogue';

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
/** Dollars with exactly two decimals: "4,578.98", never "1,336.411". */
const money = (n: number) => (n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * The Client Answer for a product name.
 *
 * The site's own lists come first, because a portfolio piece declares its
 * answer ("The Frame Shop" is a business site) where its title alone would not
 * say so. The wording match covers price lines and anything typed by hand.
 */
function answerFor(description: string): ClientExplainer | undefined {
  const declared =
    // Portfolio titles lost their subtitles on 19 Nov 2026 ("Haven: AI Home
    // Integration System" became "Haven"); older bookings still carry the long form.
    [...PORTFOLIO, ...SERVICES].find((p) => p.title === description || description.startsWith(`${p.title}:`))?.explainerId ??
    // A service saved at a size reads "Custom Web Design & Development (One page)";
    // the size, not the service, says which answer applies.
    SERVICES.flatMap((s) => (s.sizes ?? []).map((z) => ({ title: `${s.title} (${z.label})`, id: z.explainerId })))
      .find((z) => z.title === description)?.id;
  return explainerById(declared) ?? explainerForDescription(description);
}

/**
 * Every line on an invoice carries an answer (Otis, 5 Nov 2026). Work that
 * matches no product is, by definition, scoped work, so it gets that answer
 * rather than none. An `explainerId` of '' means "None" was chosen on purpose.
 */
const SCOPED_WORK = 'exp_consultation';

/**
 * Put a Client Answer on an invoice line, so the client reads what the line is,
 * what it includes, what it does not, and how long it takes, on the invoice.
 *
 * A price line already lists what its own tier includes, and that list wins;
 * the answer's list fills a line that has none, such as one from a saved list.
 */
function attachAnswer(item: InvoiceLineItem, answer: ClientExplainer | undefined, auto = true): InvoiceLineItem {
  if (!answer) return item;
  const previous = explainerById(item.explainerId);
  const own = (item.deliverables ?? []).filter(Boolean);
  // A list that is just the previous answer's is replaced along with it.
  const ownIsPrevious =
    !!previous && own.join('\n') === previous.included.map((x) => x.what).join('\n');
  return {
    ...item,
    explainerId: answer.id,
    explainerAuto: auto,
    summary: answer.summary,
    timeline: answer.timeline,
    excluded: [...answer.excluded],
    deliverables: own.length && !ownIsPrevious ? item.deliverables : answer.included.map((x) => x.what),
  };
}

function detachAnswer(item: InvoiceLineItem): InvoiceLineItem {
  const previous = explainerById(item.explainerId);
  const own = (item.deliverables ?? []).filter(Boolean);
  // The answer's own list goes with it, so the next answer picked starts clean.
  const ownIsPrevious =
    !!previous && own.join('\n') === previous.included.map((x) => x.what).join('\n');
  const rest: InvoiceLineItem = {
    ...item,
    explainerId: '',
    explainerAuto: false,
    deliverables: ownIsPrevious ? [] : item.deliverables,
  };
  delete rest.summary;
  delete rest.timeline;
  delete rest.excluded;
  return rest;
}

const withAnswer = (item: InvoiceLineItem): InvoiceLineItem =>
  attachAnswer(item, answerFor(item.description) ?? explainerById(SCOPED_WORK));

/** A line from before answers were attached, or one that slipped through, gets one. */
/**
 * Who an invoice is billed to, as the client should read it. Invoices saved before 2 Jan 2027 had
 * the studio's own details filled in wherever the client's were left blank; those never print.
 */
const STUDIO_DETAILS = ['meridian interface', 'meridianinterface@gmail.com', 'otis@meridianinterface.com', '281-882-9198', 'internal client / owner account'];
/** A line's name as the client reads it: the price list's own notes, like "(Boutique Rate)", stay off. */
const clientTitle = (title: string) => title.replace(/\s*\([^)]*(?:Boutique|Meridian)[^)]*\)+/g, '').trim();

/** The tag beside a line, in the client's words. */
const clientTag = (tag: string) => (tag === 'Full Agency Package' ? 'Package' : tag === 'Hourly Design & Engineering' ? 'Hourly work' : tag);

function billedTo(inv: OwnerInvoice) {
  const own = (v?: string) => { const t = (v ?? '').trim(); return STUDIO_DETAILS.includes(t.toLowerCase()) ? '' : t; };
  const name = own(inv.clientName), company = own(inv.clientCompany);
  return {
    name: name || company || 'Client name not added yet',
    company: name ? company : '',
    contact: [own(inv.clientEmail), own(inv.clientPhone)].filter(Boolean).join(' • '),
  };
}

const ensureAnswer = (item: InvoiceLineItem): InvoiceLineItem =>
  item.explainerId === undefined ? withAnswer(item) : item;

/** Tags that stand for a single product, and that product's answer. */
const TAG_ANSWERS: Record<string, string> = {
  'Video Ads': 'exp_video_ad',
  'Agent CRM': 'exp_agent_crm',
  'Hiring API': 'exp_hiring_api',
  'Hourly Design & Engineering': 'exp_hourly',
};

/** The invoice tag for a line that arrives with no tag of its own (a saved list). */
function categoryFor(answer: ClientExplainer): InvoiceLineItem['category'] {
  if (answer.id === 'exp_agent_crm') return 'Agent CRM';
  if (answer.id === 'exp_hiring_api') return 'Hiring API';
  switch (answer.category) {
    case 'Websites': return 'Web Design';
    case 'Brand & Logo': return 'Logo Design';
    case 'Packages': return 'Full Agency Package';
    case 'Video Ads': return 'Video Ads';
    default: return 'Custom';
  }
}

/** The answers in the order the Client Answers tab shows them, for the picker. */
const ANSWER_GROUPS = CLIENT_EXPLAINERS.reduce<{ category: string; items: ClientExplainer[] }[]>((groups, e) => {
  const group = groups.find((g) => g.category === e.category);
  if (group) group.items.push(e);
  else groups.push({ category: e.category, items: [e] });
  return groups;
}, []);
import { OwnerPhotoControl } from './OwnerPhotoControl';
import { ErrorBoundary } from './ErrorBoundary';
import { SecurityPanel } from './SecurityPanel';
import { daysFromToday, shortDate, todayISO } from '../lib/dates';
import {
  portalStatus,
  deleteInvoice as deleteInvoiceRemote,
  isSignedIn,
  listInvoices,
  login as ownerLogin,
  saveInvoice as saveInvoiceRemote,
  signOut,
  onSessionRejected,
} from '../lib/ownerStore';

/**
 * A number box that leaves the typing alone. It used to correct every keystroke,
 * so clearing a quantity put a 1 back and typing 2 made it 12. Now the text is
 * kept as typed, the invoice follows each valid number, and the box settles on
 * the real value when you leave it.
 */
const NumberField: React.FC<{
  value: number;
  min: number;
  max: number;
  onValue: (n: number) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'min' | 'max' | 'type' | 'step' | 'onChange' | 'onBlur'>> = ({ value, min, max, onValue, ...rest }) => {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input
      {...rest}
      type="number"
      inputMode="decimal"
      step="any"
      min={min}
      max={max}
      value={typed ?? value}
      onChange={(e) => {
        setTyped(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== '' && Number.isFinite(n)) onValue(Math.min(max, Math.max(min, n)));
      }}
      onBlur={() => setTyped(null)}
    />
  );
};

interface OwnerInvoiceViewProps {
  onTabChange?: (tab: any) => void;
}

export const OwnerInvoiceView: React.FC<OwnerInvoiceViewProps> = () => {
  // Owner Authentication Gate State.
  // The session is a short-lived signed token from the `owner` edge function,
  // held in sessionStorage — it dies with the tab and carries no secret.
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => isSignedIn());
  const [pinInput, setPinInput] = useState('');
  // Shown only when the server says two-step sign-in is on.
  const [twoStep, setTwoStep] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  // null = still asking the server whether a passcode is configured.
  const [passcodeConfigured, setPasscodeConfigured] = useState<boolean | null>(null);
  const [portalReachable, setPortalReachable] = useState(true);
  const [statusCheck, setStatusCheck] = useState(0);
  // True when the server could not be reached and we are on local copies.
  const [offline, setOffline] = useState(false);

  // Which area of the portal is showing: invoices/pricing or photo control.
  const [portalTab, setPortalTab] = useState<'invoices' | 'picks' | 'marketing' | 'answers' | 'links' | 'health' | 'stack' | 'photos' | 'security'>('invoices');

  // Pricing Reference Sub-Tab State
  const [pricingTab, setPricingTab] = useState<'bundles' | 'logo' | 'web' | 'presets'>('bundles');

  // Invoice Management State
  const [invoices, setInvoices] = useState<OwnerInvoice[]>([]);
  const [activeInvoice, setActiveInvoice] = useState<OwnerInvoice | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState<OwnerInvoice | null>(null);

  // Escape always closes the preview. The close button is reachable again, but
  // a modal should never have exactly one exit that depends on the layout being
  // right.
  useEffect(() => {
    if (!showPrintModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPrintModal]);

  // New/Editing Invoice Form State
  const [formClientName, setFormClientName] = useState('');
  const [formClientCompany, setFormClientCompany] = useState('');
  const [formClientEmail, setFormClientEmail] = useState('');
  const [formClientPhone, setFormClientPhone] = useState('');
  const [formIssueDate, setFormIssueDate] = useState(todayISO);
  const [formDueDate, setFormDueDate] = useState(() => daysFromToday(14));
  const [formStatus, setFormStatus] = useState<'Draft' | 'Issued' | 'Paid' | 'Internal Audit'>('Issued');
  const [formNotes, setFormNotes] = useState('');
  const [formDiscount, setFormDiscount] = useState<number>(0);
  const [formTax, setFormTax] = useState<number>(0);
  // Why the form reports its own errors: see the `noValidate` note on <form>.
  const [saveError, setSaveError] = useState<string | null>(null);

  // Pricing arrives from the server after sign-in rather than shipping in the
  // bundle — see src/lib/catalogue.ts. `null` means "still loading"; an empty
  // catalogue after loading means the fetch failed, which the UI says out loud
  // rather than rendering empty tabs that look like there is nothing to sell.
  const [catalogue, setCatalogue] = useState<PricingCatalogue | null>(null);
  const [catalogueFailed, setCatalogueFailed] = useState(false);
  const cat = catalogue ?? EMPTY_CATALOGUE;

  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([]);

  // Ask the server whether a passcode exists, so the gate can show the right
  // screen instead of a form that might be impossible to satisfy.
  useEffect(() => {
    let cancelled = false;
    portalStatus().then((s) => {
      if (cancelled) return;
      setPortalReachable(s.reachable);
      setPasscodeConfigured(s.configured);
      setTwoStep(s.twoStep);
    });
    return () => { cancelled = true; };
  }, [statusCheck]);

  // Put the gate back the moment the server refuses this session.
  //
  // `isUnlocked` starts from isSignedIn(), which only asks whether a token
  // string exists — not whether the server signed it. That is deliberate (it
  // avoids a round trip before showing the portal a returning owner is
  // entitled to) and it means anyone can open the portal SHELL by writing any
  // value into sessionStorage. No records ever load, because every request is
  // rejected, but a portal that sits there looking open reads as access that
  // was never granted. This closes it the instant the server says no.
  useEffect(() => {
    onSessionRejected(() => {
      takePendingDelete(); // the server said no, so that invoice was not deleted: drop the Undo bar
      setIsUnlocked(false);
      setInvoices([]);
      setCatalogue(EMPTY_CATALOGUE);
      setPinError('That session is no longer valid. Enter the passcode again.');
    });
    return () => onSessionRejected(null);
  }, []);

  // Invoices come from the server once unlocked. Nothing is fetched before
  // that — the list is not public data.
  useEffect(() => {
    if (!isUnlocked) return;
    let cancelled = false;
    listInvoices()
      .then(({ invoices: remote, offline: isOffline }) => {
        if (cancelled) return;
        setOffline(isOffline);
        setInvoices(remote);
      })
      // A rejected session already re-locked the portal above; there is nothing
      // to show and nothing to report beyond that.
      .catch(() => { if (!cancelled) setInvoices([]); });
    return () => { cancelled = true; };
  }, [isUnlocked]);

  // Pricing comes down the same way, and for the same reason: it is not public
  // data. Before this it was compiled into the bundle, where any visitor could
  // read the whole rate card out of the site's own JavaScript.
  useEffect(() => {
    if (!isUnlocked) return;
    let cancelled = false;
    fetchCatalogue().then((c) => {
      if (cancelled) return;
      setCatalogue(c ?? EMPTY_CATALOGUE);
      setCatalogueFailed(c === null);
    });
    return () => { cancelled = true; };
  }, [isUnlocked]);

  // The passcode is compared on the server, against a secret the browser never
  // receives. Nothing here can reveal it, and repeated guesses are throttled.
  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    setChecking(true);
    setPinError(null);
    const result = await ownerLogin(pinInput.trim(), twoStep ? codeInput : undefined);
    setChecking(false);
    // A code is single use, so clear it either way; a retry needs the next one.
    setCodeInput('');
    if (result.ok) {
      setIsUnlocked(true);
      setPinInput('');
    } else {
      setPinError(result.message);
    }
  };

  const handleLockPortal = () => {
    // A delete still waiting behind Undo goes to the server first, while the
    // session that authorises it still exists.
    finishPendingDelete();
    signOut();
    setIsUnlocked(false);
    setInvoices([]);
  };

  // Calculations, each rounded to the cent so what is shown is what is stored.
  const subtotal = cents(lineItems.reduce((sum, item) => sum + (item.amount || 0), 0));
  const discountAmount = cents((subtotal * formDiscount) / 100);
  const taxableAmount = cents(subtotal - discountAmount);
  const taxAmount = cents((taxableAmount * formTax) / 100);
  const grandTotal = cents(taxableAmount + taxAmount);

  // Invoice Items Management
  const handleStartNewInvoiceWithItems = (items: InvoiceLineItem[]) => {
    setActiveInvoice(null);
    setFormClientName('');
    setFormClientCompany('');
    setFormClientEmail('');
    setFormClientPhone('');
    setFormIssueDate(todayISO());
    setFormDueDate(daysFromToday(14));
    setFormStatus('Issued');
    setFormNotes('');
    setFormDiscount(0);
    setFormTax(0);
    setLineItems(items);
    setIsCreatingNew(true);
  };

  /**
   * Start an invoice from a client's saved list.
   *
   * This is the step that used to be retyping. The client picked the items on
   * the site; they arrive in the Saved Lists tab; this carries them straight
   * onto a draft invoice along with who sent them, so the only thing left to
   * do is the one thing that was always Meridian's to do — decide what each
   * line costs.
   *
   * Every rate starts at zero deliberately. A guessed number that reaches a
   * client is worse than an empty field, and the whole point of the saved-list
   * flow is that pricing happens here, deliberately, after the conversation.
   */
  const handleStartInvoiceFromLead = (lead: InboxLead) => {
    const items: InvoiceLineItem[] = lead.items.map((item, n) => {
      const line: InvoiceLineItem = {
        id: `li_${Date.now()}_${n}`,
        description: item.title,
        deliverables: [],
        category: 'Custom',
        quantity: 1,
        rate: 0,
        amount: 0,
      };
      // The product's Client Answer itemises the line. Without one, the
      // category shown on the site becomes the deliverable line rather than
      // being dropped; it is what the client thought they were choosing.
      const answer = answerFor(item.title);
      return answer
        ? attachAnswer({ ...line, category: categoryFor(answer) }, answer)
        : withAnswer({ ...line, deliverables: item.detail ? [item.detail] : [] });
    });

    setActiveInvoice(null);
    setFormClientName(lead.client.name ?? '');
    setFormClientCompany(lead.client.company ?? '');
    setFormClientEmail(lead.client.email ?? '');
    setFormClientPhone(lead.client.phone ?? '');
    setFormIssueDate(todayISO());
    setFormDueDate(daysFromToday(14));
    setFormStatus('Draft');
    setFormNotes(
      [
        `From the client's saved list${lead.appointmentId ? ` (${lead.appointmentId})` : ''}.`,
        lead.saidByClient ? `They said: ${lead.saidByClient}` : '',
      ].filter(Boolean).join('\n'),
    );
    setFormDiscount(0);
    setFormTax(0);
    setLineItems(items);
    setIsCreatingNew(true);
    setPortalTab('invoices');
  };

  const handleAddBundleToInvoice = (bundle: BundledPackage) => {
    const newItem: InvoiceLineItem = {
      id: `li_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      // The package name is the line; its features become the itemised
      // breakdown rather than being flattened into the description.
      description: bundle.name,
      deliverables: [...bundle.features],
      category: 'Web Design',
      quantity: 1,
      rate: bundle.defaultPrice,
      amount: bundle.defaultPrice
    };

    if (!isCreatingNew) {
      handleStartNewInvoiceWithItems([withAnswer(newItem)]);
    } else {
      setLineItems([...lineItems, withAnswer(newItem)]);
    }
  };

  const handleAddLogoTierToInvoice = (tier: LogoPricingTier, isFullPackage: boolean) => {
    const title = isFullPackage ? `Full Brand Identity Package (${tier.providerTier})` : `Basic Logo Design (${tier.providerTier})`;
    const desc = isFullPackage ? tier.fullBrandDesc : tier.basicLogoDesc;
    const rate = isFullPackage ? tier.fullBrandRate : tier.basicLogoRate;

    const newItem: InvoiceLineItem = {
      id: `li_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      description: clientTitle(title),
      deliverables:
        (isFullPackage ? tier.fullBrandDeliverables : tier.basicLogoDeliverables) ??
        splitDeliverables(desc),
      category: 'Logo Design',
      quantity: 1,
      rate,
      amount: rate
    };

    if (!isCreatingNew) {
      handleStartNewInvoiceWithItems([withAnswer(newItem)]);
    } else {
      setLineItems([...lineItems, withAnswer(newItem)]);
    }
  };

  const handleAddWebScopeToInvoice = (scope: WebPricingScope) => {
    const newItem: InvoiceLineItem = {
      id: `li_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      description: scope.scopeTitle,
      // Prefer the client-facing wording; fall back to splitting studio prose.
      deliverables: scope.plainDeliverables ?? splitDeliverables(scope.deliverables),
      category: 'Web Design',
      quantity: 1,
      rate: scope.boutiqueAvg,
      amount: scope.boutiqueAvg
    };

    if (!isCreatingNew) {
      handleStartNewInvoiceWithItems([withAnswer(newItem)]);
    } else {
      setLineItems([...lineItems, withAnswer(newItem)]);
    }
  };

  const handleAddPreset = (preset: PricingPreset) => {
    const newItem: InvoiceLineItem = {
      id: `li_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      description: clientTitle(preset.title),
      deliverables:
        (preset as { plainDeliverables?: string[] }).plainDeliverables ??
        splitDeliverables(preset.description),
      category: preset.category as any,
      quantity: 1,
      rate: preset.rate,
      amount: preset.rate
    };

    if (!isCreatingNew) {
      handleStartNewInvoiceWithItems([withAnswer(newItem)]);
    } else {
      setLineItems([...lineItems, withAnswer(newItem)]);
    }
  };

  /**
   * Turn a prose deliverables blurb into discrete items.
   *
   * The catalogue stores some scopes as one sentence ("Responsive landing page,
   * lead capture, mobile optimization, basic SEO.") and others as a real array.
   * Splitting on commas and bullets gets the prose ones onto the same footing so
   * every line on an invoice itemises the same way. Each item is capitalised and
   * stripped of its trailing period, because it is being presented as a list
   * entry rather than a clause.
   */
  const splitDeliverables = (text: string): string[] =>
    text
      .split(/[•;]|,(?![^(]*\))/)
      .map((part) => part.replace(/\.$/, '').trim())
      .filter((part) => part.length > 1)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1));

  const handleUpdateDeliverable = (itemId: string, index: number, value: string) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId
        ? { ...item, deliverables: (item.deliverables ?? []).map((d, i) => (i === index ? value : d)) }
        : item
    ));
  };

  const handleAddDeliverable = (itemId: string) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId
        ? { ...item, deliverables: [...(item.deliverables ?? []), ''] }
        : item
    ));
  };

  const handleSetAnswer = (itemId: string, explainerId: string) => {
    setLineItems(lineItems.map((item) =>
      item.id !== itemId
        ? item
        : explainerId
          ? attachAnswer(item, explainerById(explainerId), false)
          : detachAnswer(item)
    ));
  };

  const handleUpdateExcluded = (itemId: string, index: number, value: string) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId
        ? { ...item, excluded: (item.excluded ?? []).map((d, i) => (i === index ? value : d)) }
        : item
    ));
  };

  const handleAddExcluded = (itemId: string) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId ? { ...item, excluded: [...(item.excluded ?? []), ''] } : item
    ));
  };

  const handleRemoveExcluded = (itemId: string, index: number) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId
        ? { ...item, excluded: (item.excluded ?? []).filter((_, i) => i !== index) }
        : item
    ));
  };

  const handleUpdateAnswerText = (itemId: string, field: 'summary' | 'timeline', value: string) => {
    setLineItems(lineItems.map((item) => (item.id === itemId ? { ...item, [field]: value } : item)));
  };

  const handleRemoveDeliverable = (itemId: string, index: number) => {
    setLineItems(lineItems.map((item) =>
      item.id === itemId
        ? { ...item, deliverables: (item.deliverables ?? []).filter((_, i) => i !== index) }
        : item
    ));
  };

  const handleAddCustomLine = () => {
    const newItem: InvoiceLineItem = {
      id: `li_${Date.now()}`,
      description: 'Custom Service / Design Consultation',
      category: 'Custom',
      quantity: 1,
      rate: 0,
      amount: 0
    };
    setLineItems([...lineItems, withAnswer(newItem)]);
  };

  const handleUpdateLineItem = (id: string, field: keyof InvoiceLineItem, value: any) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          const qty = field === 'quantity' ? Number(value) : item.quantity;
          const rt = field === 'rate' ? Number(value) : item.rate;
          updated.amount = cents(qty * rt);
        }
        // Until an answer is picked by hand (or None is chosen), the line's
        // answer follows it: renaming it to a product brings that product's
        // answer, and a tag that names one product replaces the scoped-work
        // fallback. A name that matches nothing leaves the answer as it is.
        const followsLine = item.explainerAuto !== false && item.explainerId !== '';
        if (field === 'description' && followsLine) {
          const next = answerFor(String(value));
          if (next && next.id !== item.explainerId) return attachAnswer(updated, next);
        }
        if (field === 'category' && followsLine && (!item.explainerId || item.explainerId === SCOPED_WORK)) {
          const next = explainerById(TAG_ANSWERS[String(value)]);
          if (next) return attachAnswer(updated, next);
        }
        return updated;
      }
      return item;
    }));
  };

  const handleRemoveLineItem = (id: string) => {
    setLineItems(lineItems.filter(item => item.id !== id));
  };

  /**
   * The next free invoice number.
   *
   * This used to be `invoices.length + 1`, which is only correct while nothing
   * is ever deleted. Delete INV-OWN-2026-002 out of three invoices and the next
   * new invoice is numbered 003 again — and because saving upserts by id, it
   * overwrites the existing 003 instead of filing alongside it. Silently, with
   * the directory showing one row where two should be.
   *
   * Counting from the highest number actually in use fixes that; the loop after
   * it is a belt-and-braces guard for ids that arrived from another device.
   */
  const nextInvoiceId = (): string => {
    const prefix = `INV-OWN-${new Date().getFullYear()}-`;
    // An invoice just deleted is still on the server until its Undo runs out.
    // Reusing its number would hand that delayed delete the new invoice.
    const waiting = pendingDeleteRef.current?.invoice;
    const numbered = waiting ? [...invoices, waiting] : invoices;
    const highest = numbered.reduce((max, inv) => {
      if (typeof inv.id !== 'string' || !inv.id.startsWith(prefix)) return max;
      const n = Number(inv.id.slice(prefix.length));
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);

    let next = highest + 1;
    const taken = new Set(numbered.map(i => i.id));
    while (taken.has(`${prefix}${String(next).padStart(3, '0')}`)) next += 1;
    return `${prefix}${String(next).padStart(3, '0')}`;
  };

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();

    // The form is noValidate, so every rejection has to be made here — and has
    // to be shown. A Save button that does nothing is the bug being fixed.
    if (lineItems.length === 0) {
      setSaveError('Add at least one line item before saving this invoice.');
      return;
    }
    const unpriced = lineItems.find(item => !Number.isFinite(Number(item.rate)) || Number(item.rate) < 0);
    if (unpriced) {
      setSaveError(`"${unpriced.description || 'A line item'}" needs a rate of $0 or more.`);
      return;
    }
    const uncounted = lineItems.find(item => !(Number(item.quantity) > 0));
    if (uncounted) {
      setSaveError(`"${uncounted.description || 'A line item'}" needs a quantity above 0.`);
      return;
    }
    const unnamed = lineItems.find(item => !item.description.trim());
    if (unnamed) {
      setSaveError('Every line item needs a description — that is what the client reads.');
      return;
    }
    // An invoice marked Issued or Paid is one a client reads, so it has to name them and a total.
    if (formStatus === 'Issued' || formStatus === 'Paid') {
      if (!formClientName.trim() && !formClientCompany.trim()) {
        setSaveError('Add the client\'s name or company, or set the status to Draft.');
        return;
      }
      if (grandTotal <= 0) {
        setSaveError('The total is $0. Add the prices, or set the status to Draft.');
        return;
      }
    }
    setSaveError(null);

    const invoiceId = activeInvoice ? activeInvoice.id : nextInvoiceId();

    const newInvoice: OwnerInvoice = {
      id: invoiceId,
      clientName: formClientName.trim(),
      clientCompany: formClientCompany.trim(),
      clientEmail: formClientEmail.trim(),
      clientPhone: formClientPhone.trim(),
      issueDate: formIssueDate,
      dueDate: formDueDate,
      lineItems: lineItems.map(ensureAnswer),
      subtotal,
      discountPercentage: formDiscount,
      taxPercentage: formTax,
      totalAmount: grandTotal,
      status: formStatus,
      notes: formNotes,
      isOwnerOnly: true,
      createdAt: activeInvoice?.createdAt || todayISO()
    };

    let updatedList: OwnerInvoice[];
    if (activeInvoice) {
      updatedList = invoices.map(i => i.id === activeInvoice.id ? newInvoice : i);
    } else {
      updatedList = [newInvoice, ...invoices];
    }

    setInvoices(updatedList);
    // Optimistic: the list updates immediately, then the server confirms. If it
    // cannot be reached the seam keeps a local copy and says so, rather than
    // pretending the invoice was filed.
    void saveInvoiceRemote(newInvoice)
      .then(({ offline: isOffline }) => setOffline(isOffline))
      .catch(() => setPinError('Your session expired before that invoice reached the server. It is kept on this device: enter the passcode and it uploads.'));

    setIsCreatingNew(false);
    setActiveInvoice(null);
    setShowPrintModal(newInvoice);
  };

  const handleEditInvoice = (inv: OwnerInvoice) => {
    setSaveError(null);
    setActiveInvoice(inv);
    setFormClientName(inv.clientName);
    setFormClientCompany(inv.clientCompany);
    setFormClientEmail(inv.clientEmail);
    setFormClientPhone(inv.clientPhone);
    setFormIssueDate(inv.issueDate);
    setFormDueDate(inv.dueDate);
    setFormStatus(inv.status);
    setFormNotes(inv.notes);
    setFormDiscount(inv.discountPercentage || 0);
    setFormTax(inv.taxPercentage || 0);
    setLineItems((inv.lineItems || []).map(ensureAnswer));
    setIsCreatingNew(true);
  };

  /* Delete, with Undo (13 Nov).
     This used to be a browser confirm() that said "cannot be undone" and then
     deleted at once. Now the invoice leaves the list straight away and the
     server delete waits UNDO_MS behind an Undo bar, so a slip is one tap to
     take back. One undo at a time: deleting a second invoice finishes the
     first. Leaving the page finishes it too. If the tab closes first, the
     delete never reaches the server and the invoice is back on the next
     visit, which is the safe way round. */
  const UNDO_MS = 8000;
  const [pendingDelete, setPendingDelete] = useState<{ invoice: OwnerInvoice; index: number } | null>(null);
  const pendingDeleteRef = useRef<{ invoice: OwnerInvoice; index: number } | null>(null);
  const deleteTimer = useRef<number | null>(null);

  const takePendingDelete = () => {
    if (deleteTimer.current !== null) { window.clearTimeout(deleteTimer.current); deleteTimer.current = null; }
    const pending = pendingDeleteRef.current;
    pendingDeleteRef.current = null;
    setPendingDelete(null);
    return pending;
  };

  const finishPendingDelete = () => {
    const pending = takePendingDelete();
    if (!pending) return;
    void deleteInvoiceRemote(pending.invoice.id)
      .then(({ offline: isOffline }) => setOffline(isOffline))
      .catch(() => setPinError('Your session expired before that delete reached the server. Enter the passcode and delete it again.'));
  };

  const handleDeleteInvoice = (id: string) => {
    finishPendingDelete();
    const index = invoices.findIndex(i => i.id === id);
    if (index < 0) return;
    const pending = { invoice: invoices[index], index };
    setInvoices(invoices.filter(i => i.id !== id));
    pendingDeleteRef.current = pending;
    setPendingDelete(pending);
    deleteTimer.current = window.setTimeout(finishPendingDelete, UNDO_MS);
  };

  const undoDeleteInvoice = () => {
    const pending = takePendingDelete();
    if (!pending) return;
    setInvoices(current => {
      if (current.some(i => i.id === pending.invoice.id)) return current;
      const next = [...current];
      next.splice(Math.min(pending.index, next.length), 0, pending.invoice);
      return next;
    });
  };

  // Leaving the portal with a delete still waiting: finish it.
  useEffect(() => () => {
    if (deleteTimer.current !== null) window.clearTimeout(deleteTimer.current);
    const pending = pendingDeleteRef.current;
    pendingDeleteRef.current = null;
    if (pending) void deleteInvoiceRemote(pending.invoice.id).catch(() => { /* still there next visit */ });
  }, []);

  const handleStartNewInvoice = () => {
    setSaveError(null);
    setActiveInvoice(null);
    setFormClientName('');
    setFormClientCompany('');
    setFormClientEmail('');
    setFormClientPhone('');
    setFormIssueDate(todayISO());
    setFormDueDate(daysFromToday(14));
    setFormStatus('Issued');
    setFormNotes('');
    setFormDiscount(0);
    setFormTax(0);
    // Starts with no lines: every price comes from the price list or is typed, never guessed.
    setLineItems([]);
    setIsCreatingNew(true);
  };

  // No passcode exists in this build, so the gate cannot be opened. Say so.
  // Still asking the server. Showing either gate now would flash the wrong one.
  if (!isUnlocked && passcodeConfigured === null) {
    return (
      <main className="pt-28 pb-20 px-4 max-w-md mx-auto min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
          <p className="font-body text-sm text-slate-500">Checking the portal…</p>
        </div>
      </main>
    );
  }

  // The server did not answer. Say that, not "set a passcode".
  if (!isUnlocked && !portalReachable) {
    return (
      <main className="pt-28 pb-20 px-4 max-w-md mx-auto min-h-screen flex items-center justify-center animate-fadeIn">
        <div role="alert" className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 md:p-8 w-full space-y-4 text-center">
          <span className="material-symbols-outlined text-3xl text-amber-600" aria-hidden="true">cloud_off</span>
          <h1 className="font-display font-black text-xl text-slate-900">Can&rsquo;t reach the studio server</h1>
          <p className="font-body text-sm text-slate-600 leading-relaxed">
            Check your connection and try again. Nothing is wrong with your passcode,
            and nothing needs changing in Supabase.
          </p>
          <button
            type="button"
            onClick={() => { setPasscodeConfigured(null); setPortalReachable(true); setStatusCheck((n) => n + 1); }}
            className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!isUnlocked && passcodeConfigured === false) {
    return (
      <main className="pt-28 pb-20 px-4 max-w-lg mx-auto min-h-screen flex items-center justify-center animate-fadeIn">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 md:p-8 w-full space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">key_off</span>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Internal Portal
              </div>
              <h1 className="font-display font-black text-xl text-slate-900 pt-1">
                Set a passcode to open this
              </h1>
            </div>
          </div>

          <p className="font-body text-sm text-slate-600 leading-relaxed">
            The Invoice &amp; Pricing Manager is installed and ready. It just
            has no passcode yet, so there is nothing to unlock it with.
          </p>

          <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside marker:text-slate-400 marker:font-bold">
            <li>Open the Supabase project &rarr; Edge Functions &rarr; Secrets.</li>
            <li>
              Add{' '}
              <code className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono text-[12px] text-slate-900">
                OWNER_PASSCODE
              </code>{' '}
              and set it to a passcode only you know.
            </li>
            <li>Reload this page. This screen becomes the passcode prompt.</li>
          </ol>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
            <p className="text-[12px] font-bold text-slate-800 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm" aria-hidden="true">shield</span>
              Set it as a Supabase secret, not a site variable
            </p>
            <p className="text-[12px] text-slate-600 leading-relaxed">
              Anything named <code className="font-mono">VITE_&hellip;</code> is compiled
              into the pages this site serves, so a passcode set there is readable by
              anyone who opens the site&rsquo;s source. A Supabase secret stays on the
              server. The passcode is checked there and never sent to a browser.
            </p>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
            Invoices are stored in the Meridian database, not in this browser, so
            they survive a cleared cache and follow you between devices.
          </p>
        </div>
      </main>
    );
  }

  // Locked Gate View
  if (!isUnlocked) {
    return (
      <main className="pt-28 pb-20 px-4 max-w-md mx-auto min-h-screen flex items-center justify-center animate-fadeIn">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 md:p-8 w-full text-center space-y-6">
          <div className="w-16 h-16 bg-slate-900 text-blue-400 rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">lock</span>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-bold uppercase tracking-wider">
              <span>Internal Portal</span>
            </div>
            <h1 className="font-display font-black text-2xl text-slate-900 pt-2">
              Owner Security Access
            </h1>
            <p className="font-body text-xs text-slate-600 leading-relaxed">
              Enter studio owner passcode to manage invoices, your price list and billing records.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                Owner Passcode / PIN
              </label>
              <input
                type="password"
                aria-label="Owner passcode"
                placeholder="Enter owner passcode"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                disabled={checking}
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-mono font-bold text-slate-900 outline-none transition-colors ${
                  pinError ? 'border-red-500 bg-red-50' : 'border-slate-300 focus:border-slate-900'
                }`}
                autoFocus
              />
              {pinError && (
                <p className="text-[11px] text-red-600 font-bold mt-1" role="alert">
                  {pinError}
                </p>
              )}
            </div>

            {twoStep && (
              <div>
                <label htmlFor="owner-code" className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  6-digit code from your authenticator app
                </label>
                <input
                  id="owner-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="123456"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setPinError(null);
                  }}
                  disabled={checking}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-slate-900 rounded-xl text-sm font-mono font-bold tracking-[0.3em] text-slate-900 outline-none transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={checking || !pinInput.trim() || (twoStep && codeInput.length !== 6)}
              className="w-full py-3 bg-[#0f172a] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">key</span>
              {checking ? 'Checking\u2026' : 'Authenticate Owner Access'}
            </button>
          </form>

          <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-100">
            Checked on the server, and rate limited. The passcode is never sent to
            or stored in this browser.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-24 pb-24 px-4 md:px-8 lg:px-12 max-w-[1440px] mx-auto min-h-screen bg-slate-50 animate-fadeIn">
      {/* Header Bar */}
      <section className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-full text-[11px] font-extrabold uppercase tracking-widest flex items-center gap-1">
              <span className="material-symbols-outlined text-xs" aria-hidden="true">verified_user</span>
              Internal
            </span>
            <span className="text-xs text-slate-500 font-mono">Meridian Interface</span>
          </div>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight pt-2">
            Invoice & Pricing Manager
          </h1>
          <p className="text-xs text-slate-600 max-w-3xl pt-1 leading-relaxed">
            Make a client invoice from your price list, a package or a client's saved list, then print it or save it as a PDF.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { setPortalTab('invoices'); handleStartNewInvoice(); }}
            className="px-5 py-2.5 bg-[#0f172a] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-md flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">post_add</span>
            Create Invoice
          </button>
          <button
            onClick={handleLockPortal}
            className="px-3 py-2.5 bg-slate-200 text-slate-700 hover:bg-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1"
            title="Lock Owner Portal"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">lock</span>
            Lock
          </button>
        </div>
      </section>

      {offline && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <span className="material-symbols-outlined text-amber-600 text-lg shrink-0" aria-hidden="true">cloud_off</span>
          <div className="text-[12px] leading-relaxed text-amber-900">
            <strong className="font-bold">Working offline.</strong> The Meridian
            database could not be reached, so changes are being kept in this browser
            only. They will be filed the next time you sign in with a connection.
          </div>
        </div>
      )}

      {/* Portal area tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {([
          { id: 'invoices', label: 'Invoices & Pricing', icon: 'receipt_long' },
          // shopping_cart: every letter is in the SUBSET font's cmap
          // (' _abcdefghiklmnoprstuvwy'). See the note below before changing it.
          { id: 'picks', label: 'Saved Lists', icon: 'shopping_cart' },
          { id: 'marketing', label: 'Marketing', icon: 'campaign' },
          // Icon names must use only letters the SUBSET font can map. Its cmap
          // covers ' _abcdefghiklmnoprstuvwy' — j, q, x and z are absent, so a
          // name containing one cannot form a ligature and the browser paints
          // the raw word instead. "quick_reference_all" did exactly that: 444px
          // of literal text at 24px, which broke the layout at phone width.
          // This is the second time (see the expand_more chevron); measure the
          // rendered width against the font size rather than trusting the name.
          { id: 'answers', label: 'Client Answers', icon: 'contact_support' },
          { id: 'links', label: 'Campaign Links', icon: 'link' },
          { id: 'health', label: 'System Health', icon: 'monitor_heart' },
          { id: 'stack', label: 'Tech Stack', icon: 'account_tree' },
          { id: 'photos', label: 'Photo Control', icon: 'photo_camera' },
          // "shield" checked against the subset font's ligature table (30 Sep).
          { id: 'security', label: 'Security', icon: 'shield' }
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPortalTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              portalTab === t.id
                ? 'bg-[#0f172a] text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/*
        A silent empty catalogue is the worst outcome here: the pricing tabs
        render with nothing in them and look like there is nothing to sell.
        This says what actually happened. The usual cause is a browser that
        blocks storage — private mode, or a strict privacy setting — which
        stops the session token being kept, so the pricing request is never
        authorised.
      */}
      {catalogueFailed && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <span className="material-symbols-outlined text-amber-600 text-lg shrink-0" aria-hidden="true">
            price_change
          </span>
          <div className="text-[12px] leading-relaxed text-amber-900">
            <strong className="font-bold">Pricing didn't load.</strong> The catalogue lives on the
            server and is fetched after sign-in, so the pricing tabs will be empty until it
            arrives. This usually means the browser is blocking site storage — private browsing, or
            a strict privacy setting — which stops the session being kept. Invoices you have
            already saved are unaffected. Try a normal window, or sign in again.
          </div>
        </div>
      )}

      {portalTab === 'picks' && (
        <ErrorBoundary label="Saved Lists">
          <SavedListInbox onCreateInvoice={handleStartInvoiceFromLead} />
        </ErrorBoundary>
      )}
      {portalTab === 'photos' && (
        <ErrorBoundary label="Photo Control">
          <OwnerPhotoControl />
        </ErrorBoundary>
      )}

      {portalTab === 'answers' && (
        <ErrorBoundary label="Client Answers">
          <ClientExplainers prices={cat.explainer_prices} />
        </ErrorBoundary>
      )}

      {portalTab === 'links' && (
        <ErrorBoundary label="Campaign Links">
          <CampaignLinks />
        </ErrorBoundary>
      )}

      {portalTab === 'marketing' && (
        <ErrorBoundary label="Marketing">
          <MarketingQueue />
        </ErrorBoundary>
      )}
      {portalTab === 'health' && (
        <ErrorBoundary label="System Health">
          <SystemHealth />
        </ErrorBoundary>
      )}
      {portalTab === 'stack' && (
        <ErrorBoundary label="Tech Stack">
          <TechStack />
        </ErrorBoundary>
      )}
      {portalTab === 'security' && (
        <ErrorBoundary label="Security">
          <SecurityPanel />
        </ErrorBoundary>
      )}

      {portalTab === 'invoices' && (
      <>
      {/* Industry Standard Rates & Bundles Reference Matrix */}
      <section className="mb-10 bg-white border border-slate-200 rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-700 bg-blue-50 px-2.5 py-1 rounded">
              Industry Standard Benchmark Reference
            </span>
            <h2 className="font-display font-black text-xl text-slate-900 pt-1 flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500" aria-hidden="true">payments</span>
              Studio Pricing Matrices & Agency Bundled Packages
            </h2>
          </div>

          {/* Sub-Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setPricingTab('bundles')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                pricingTab === 'bundles'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">auto_awesome</span>
              Bundled Packages
            </button>
            <button
              onClick={() => setPricingTab('logo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                pricingTab === 'logo'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">palette</span>
              Logo & Brand Identity
            </button>
            <button
              onClick={() => setPricingTab('web')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                pricingTab === 'web'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">language</span>
              Web & App Development
            </button>
            <button
              onClick={() => setPricingTab('presets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                pricingTab === 'presets'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">grid_view</span>
              Quick Presets
            </button>
          </div>
        </div>

        {/* Tab 1: Recommended Agency Bundled Packages */}
        {pricingTab === 'bundles' && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-xs text-slate-600">
              Fixed bundled packages for boutique design and engineering studios like Meridian Interface:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cat.bundles.map((bundle) => (
                <div
                  key={bundle.id}
                  className="border-2 border-slate-200 hover:border-slate-900 rounded-2xl p-5 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all group"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="px-2.5 py-1 bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider rounded">
                        {bundle.name}
                      </span>
                      <div className="text-right">
                        <div className="font-display font-black text-xl text-slate-900">
                          ${bundle.defaultPrice.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-500 font-semibold">{bundle.priceRange}</div>
                      </div>
                    </div>
                    <p className="text-xs font-medium text-slate-600 pt-2 leading-relaxed">
                      {bundle.tagline}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Package Deliverables:</div>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {bundle.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-emerald-600 text-sm shrink-0 pt-0.5" aria-hidden="true">check_circle</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    onClick={() => handleAddBundleToInvoice(bundle)}
                    className="w-full py-2.5 bg-slate-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">post_add</span>
                    Add Bundle to Invoice
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Logo & Brand Identity Pricing Table */}
        {pricingTab === 'logo' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-600">
                Industry standard pricing tiers for custom logo design and full brand identity systems:
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3 w-3/12">Provider Tier</th>
                    <th className="p-3 w-4/12">Basic Logo Design Range</th>
                    <th className="p-3 w-4/12">Full Brand Identity Package Range</th>
                    <th className="p-3 w-1/12 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {cat.logo_tiers.map((tier, idx) => (
                    <tr
                      key={idx}
                      className={tier.isBoutiqueStudio ? 'bg-blue-50/60 font-medium' : 'hover:bg-slate-50'}
                    >
                      <td className="p-3 font-bold text-slate-900">
                        {tier.providerTier}
                        {tier.isBoutiqueStudio && (
                          <span className="block text-[9px] font-extrabold text-amber-800 uppercase">
                            Meridian Studio Benchmark
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-display font-black text-sm text-slate-900">{tier.basicLogo}</div>
                        <div className="text-[11px] text-slate-600 pt-0.5">{tier.basicLogoDesc}</div>
                        <button
                          onClick={() => handleAddLogoTierToInvoice(tier, false)}
                          className="mt-2 px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[10px] font-bold text-slate-800 transition-all flex items-center gap-1"
                        >
                          + Add Basic Logo (${tier.basicLogoRate})
                        </button>
                      </td>
                      <td className="p-3">
                        <div className="font-display font-black text-sm text-slate-900">{tier.fullBrandPackage}</div>
                        <div className="text-[11px] text-slate-600 pt-0.5">{tier.fullBrandDesc}</div>
                        <button
                          onClick={() => handleAddLogoTierToInvoice(tier, true)}
                          className="mt-2 px-2 py-0.5 bg-slate-900 text-white hover:bg-slate-800 rounded text-[10px] font-bold transition-all flex items-center gap-1"
                        >
                          + Add Full Brand Suite (${tier.fullBrandRate})
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <span className="material-symbols-outlined text-slate-400" aria-hidden="true">palette</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Custom Web Design & Web Development Pricing Scope Table */}
        {pricingTab === 'web' && (
          <div className="space-y-4 animate-fadeIn">
            <p className="text-xs text-slate-600">
              Standard market pricing by project complexity and studio tier:
            </p>

            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-3 w-3/12">Project Scope</th>
                    <th className="p-3 w-2/12">Freelancer Rate</th>
                    <th className="p-3 w-3/12">Boutique Studio Rate (Meridian)</th>
                    <th className="p-3 w-3/12">Key Scope Deliverables</th>
                    <th className="p-3 w-1/12 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {cat.web_scopes.map((scope, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{scope.scopeTitle}</td>
                      <td className="p-3 font-semibold text-slate-700">{scope.freelancerRate}</td>
                      <td className="p-3 bg-blue-50/50">
                        <div className="font-display font-black text-sm text-slate-900">{scope.boutiqueRate}</div>
                        <div className="text-[10px] text-slate-500">Avg Benchmark: ${scope.boutiqueAvg.toLocaleString()}</div>
                      </td>
                      <td className="p-3 text-[11px] text-slate-600 leading-relaxed">{scope.deliverables}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleAddWebScopeToInvoice(scope)}
                          className="px-2.5 py-1 bg-[#0f172a] text-white rounded text-[10px] font-bold uppercase tracking-wider hover:bg-slate-800 transition-all flex items-center gap-1"
                        >
                          + Add Scope
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-semibold">
                    <td className="p-3 font-bold text-slate-900">Hourly Rate Comparison</td>
                    {/* Benchmark bands come from the server catalogue too, so no
                        competitive figure ships in the browser. */}
                    <td className="p-3 text-slate-700">{cat.hourly_benchmarks.freelancer}</td>
                    <td className="p-3 font-bold text-slate-900 bg-amber-100/50">{cat.hourly_benchmarks.boutique}</td>
                    <td className="p-3 text-[11px] text-slate-600" colSpan={2}>
                      Boutique studio hourly rate covers dedicated senior UI/UX designers, lead full-stack engineers, and QA.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Standard Presets Grid */}
        {pricingTab === 'presets' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
            {cat.presets.map((preset) => (
              <div
                key={preset.id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-400 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded text-[10px] font-bold uppercase tracking-wider">
                      {preset.category}
                    </span>
                    <span className="font-display font-black text-sm text-slate-900">
                      ${preset.rate.toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900 pt-2 group-hover:text-blue-700 transition-colors">
                    {preset.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-400 font-semibold">Range: {preset.range}</span>
                  <button
                    onClick={() => handleAddPreset(preset)}
                    className="px-2.5 py-1 bg-slate-900 text-white rounded text-[10px] font-bold uppercase tracking-wider hover:bg-slate-800 transition-all flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-xs" aria-hidden="true">add</span>
                    Add to Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Invoice Editor Modal / View */}
      {isCreatingNew && (
        <section className="mb-10 bg-white border-2 border-slate-900 rounded-2xl shadow-2xl p-6 md:p-8 animate-fadeIn">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
            <div>
              <span className="px-2.5 py-1 bg-blue-100 text-blue-900 text-[10px] font-bold uppercase tracking-wider rounded">
                {activeInvoice ? `Editing #${activeInvoice.id}` : 'New invoice'}
              </span>
              <h2 className="font-display font-black text-2xl text-slate-900 pt-1">
                {activeInvoice ? 'Edit invoice' : 'New invoice for a client'}
              </h2>
            </div>
            <button
              onClick={() => setIsCreatingNew(false)}
              className="p-2 text-slate-400 hover:text-slate-800"
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">close</span>
            </button>
          </div>

          {/*
            noValidate is deliberate. These inputs previously carried HTML
            step constraints — the tax percentage inherited the default
            step of 1, and the line rate used step="50". A browser refuses to
            submit a form containing a step mismatch, and it reports that with
            a native tooltip on the offending field, which on a long invoice
            is usually scrolled out of sight. The visible result was a Save
            button that did nothing at all: type 8.25 for Texas sales tax,
            watch the Grand Total update correctly, click Save, and nothing
            happens. Nothing in the console, no message, no invoice.

            The steps are fixed below, but the silent-refusal mechanism is the
            real defect, so it is switched off entirely. handleSaveInvoice
            validates instead, and every rejection it makes is rendered next
            to the button that was pressed.
          */}
          <form onSubmit={handleSaveInvoice} className="space-y-6" noValidate>
            {/* Recipient / Client Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Name / Recipient</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={formClientName}
                  onChange={(e) => setFormClientName(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Company / Entity</label>
                <input
                  type="text"
                  placeholder="e.g. Jenkins Plumbing"
                  value={formClientCompany}
                  onChange={(e) => setFormClientCompany(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Email</label>
                <input
                  type="email"
                  placeholder="client@theirbusiness.com"
                  value={formClientEmail}
                  onChange={(e) => setFormClientEmail(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Phone</label>
                <input
                  type="text"
                  placeholder="(555) 000-0000"
                  value={formClientPhone}
                  onChange={(e) => setFormClientPhone(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Issue Date</label>
                <input
                  type="date"
                  value={formIssueDate}
                  onChange={(e) => setFormIssueDate(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={formDueDate}
                  onChange={(e) => setFormDueDate(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Invoice Status</label>
                <select
                  value={formStatus}
                  onChange={(e: any) => setFormStatus(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                >
                  <option value="Issued">Issued</option>
                  <option value="Paid">Paid</option>
                  <option value="Draft">Draft</option>
                  <option value="Internal Audit">For my records only</option>
                </select>
              </div>

              {/* No `www.` — the host is not configured, so a client who clicks
                  it lands on "site cannot be reached". The same string on a
                  booking confirmation did exactly that on 16 Sep. This field
                  is what gets printed on invoices and proposals. */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Studio Website</label>
                <input
                  type="text"
                  value="meridianinterface.com"
                  readOnly
                  className="w-full p-2.5 bg-slate-100 border border-slate-300 rounded-lg text-xs font-mono text-slate-600"
                />
              </div>
            </div>

            {/* Quick Add Presets Bar */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-slate-700" aria-hidden="true">bolt</span>
                Quick Add Industry Standard Rate Presets
              </div>
              <div className="flex flex-wrap gap-2">
                {cat.bundles.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleAddBundleToInvoice(b)}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg text-[11px] font-bold text-blue-900 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-xs text-amber-700" aria-hidden="true">stars</span>
                    Bundle: {b.name} (${b.defaultPrice.toLocaleString()})
                  </button>
                ))}
                {cat.presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleAddPreset(p)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-[11px] font-bold text-slate-800 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-xs text-blue-700" aria-hidden="true">add_circle</span>
                    {p.title} (${p.rate.toLocaleString()})
                  </button>
                ))}
              </div>
            </div>

            {/* Itemized Line Items Table */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Itemized Service Line Items
                </h3>
                <button
                  type="button"
                  onClick={handleAddCustomLine}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">add</span>
                  Add Custom Item
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider text-slate-600">
                      <th className="p-3 w-2/12">Category</th>
                      <th className="p-3 w-5/12">Description / Scope</th>
                      <th className="p-3 w-1/12 text-center">Qty / Hours</th>
                      <th className="p-3 w-2/12 text-right">Standard Rate ($)</th>
                      <th className="p-3 w-2/12 text-right">Amount ($)</th>
                      <th className="p-3 w-1/12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lineItems.map((item) => (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-slate-50">
                        <td className="p-3">
                          <select
                            value={item.category}
                            aria-label={`Tag for ${item.description || 'this line'}`}
                            onChange={(e: any) => handleUpdateLineItem(item.id, 'category', e.target.value)}
                            className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-bold text-slate-800"
                          >
                            <option value="Web Design">Web Design</option>
                            <option value="Logo Design">Logo Design</option>
                            <option value="Mobile App UI">Mobile App UI</option>
                            <option value="Analytics Dashboard">Analytics Dashboard</option>
                            <option value="Agent CRM">Agent CRM</option>
                            <option value="Hiring API">Hiring API</option>
                            {/* Presets carry these categories too; without an option of its
                                own a "Video Ads" line showed as "Web Design" here. */}
                            <option value="Full Agency Package">Full Agency Package</option>
                            <option value="Hourly Design & Engineering">Hourly Design &amp; Engineering</option>
                            <option value="Video Ads">Video Ads</option>
                            <option value="Custom">Custom</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={item.description}
                            aria-label="Line description"
                            onChange={(e) => handleUpdateLineItem(item.id, 'description', e.target.value)}
                            className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-semibold text-slate-900 outline-none focus:border-slate-800"
                            placeholder="Service scope..."
                          />
                        </td>
                        <td className="p-3 text-center">
                          <NumberField
                            min={0}
                            max={9999}
                            value={item.quantity}
                            aria-label={`Quantity for ${item.description || 'this line'}`}
                            onValue={(n) => handleUpdateLineItem(item.id, 'quantity', n)}
                            className="w-16 p-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-bold text-center text-slate-900 outline-none"
                          />
                        </td>
                        <td className="p-3 text-right">
                          {/* step="any", not step="50". A quoted rate is a
                              typed figure, not a dial — $2,875 is an ordinary
                              number for a custom scope and used to be rejected
                              as a step mismatch. */}
                          <NumberField
                            min={0}
                            max={10_000_000}
                            value={item.rate}
                            aria-label={`Rate for ${item.description || 'this line'}`}
                            onValue={(n) => handleUpdateLineItem(item.id, 'rate', n)}
                            className="w-24 p-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-bold text-right text-slate-900 outline-none"
                          />
                        </td>
                        <td className="p-3 text-right font-display font-black text-slate-900">
                          ${money((item.amount || 0))}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(item.id)}
                            aria-label={`Remove ${item.description || 'this line'}`}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">delete</span>
                          </button>
                        </td>
                      </tr>

                      {/* What the client gets for this line. Editable per
                          invoice, because the catalogue wording is a starting
                          point and every client's scope differs slightly. */}
                      <tr className="bg-slate-50/60">
                        <td />
                        <td colSpan={5} className="px-3 pb-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              What the client receives
                            </span>
                            <div className="flex items-center gap-3">
                              {/* The long-form answer for this exact line, one
                                  click from where the question gets asked. */}
                              <CopyExplainerButton
                                description={item.description}
                                rate={item.amount}
                                explainerId={item.explainerId}
                              />
                              <button
                                type="button"
                                onClick={() => handleAddDeliverable(item.id)}
                                aria-label={`Add a deliverable to ${item.description || 'this line'}`}
                                className="text-[11px] font-bold text-blue-700 hover:text-blue-900"
                              >
                                + Add deliverable
                              </button>
                            </div>
                          </div>

                          {(item.deliverables ?? []).length === 0 && (
                            <p className="mt-1 text-[11px] text-slate-400">
                              Nothing itemised yet. A client reading a four-figure line
                              should be able to see what it buys.
                            </p>
                          )}

                          <div className="mt-1.5 space-y-1.5">
                            {(item.deliverables ?? []).map((d, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <span className="h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                                <input
                                  type="text"
                                  value={d}
                                  aria-label={`Deliverable ${i + 1}`}
                                  placeholder="e.g. Up to 7 custom-designed pages, built mobile-first"
                                  onChange={(e) => handleUpdateDeliverable(item.id, i, e.target.value)}
                                  className="flex-1 p-1.5 bg-white border border-slate-200 rounded text-[11px] text-slate-800 outline-none focus:border-slate-400"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDeliverable(item.id, i)}
                                  className="p-1 text-slate-400 hover:text-red-600 rounded"
                                  aria-label="Remove deliverable"
                                >
                                  <span className="material-symbols-outlined text-sm" aria-hidden="true">close</span>
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* The Client Answer printed with this line. Picked
                              for the product automatically; change it, edit the
                              wording for this client, or take it off. */}
                          <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <label
                                htmlFor={`answer-${item.id}`}
                                className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                              >
                                Client answer on the invoice
                              </label>
                              <select
                                id={`answer-${item.id}`}
                                value={item.explainerId ?? ''}
                                onChange={(e) => handleSetAnswer(item.id, e.target.value)}
                                className="p-1.5 bg-white border border-slate-200 rounded text-[11px] font-bold text-slate-800"
                              >
                                <option value="">None</option>
                                {ANSWER_GROUPS.map((g) => (
                                  <optgroup key={g.category} label={g.category}>
                                    {g.items.map((e) => (
                                      <option key={e.id} value={e.id}>{e.title}</option>
                                    ))}
                                  </optgroup>
                                ))}
                              </select>
                            </div>

                            {item.explainerId && (
                              <>
                                <label className="block">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">What it is</span>
                                  <textarea
                                    rows={2}
                                    value={item.summary ?? ''}
                                    onChange={(e) => handleUpdateAnswerText(item.id, 'summary', e.target.value)}
                                    className="mt-1 w-full p-1.5 bg-white border border-slate-200 rounded text-[11px] text-slate-800 outline-none focus:border-slate-400"
                                  />
                                </label>

                                <div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Not included</span>
                                    <button
                                      type="button"
                                      onClick={() => handleAddExcluded(item.id)}
                                      aria-label={`Add a not-included line to ${item.description || 'this line'}`}
                                      className="text-[11px] font-bold text-blue-700 hover:text-blue-900"
                                    >
                                      + Add line
                                    </button>
                                  </div>
                                  <div className="mt-1 space-y-1.5">
                                    {(item.excluded ?? []).map((d, i) => (
                                      <div key={i} className="flex items-center gap-2">
                                        <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                                        <input
                                          type="text"
                                          value={d}
                                          aria-label={`Not included, line ${i + 1}`}
                                          onChange={(e) => handleUpdateExcluded(item.id, i, e.target.value)}
                                          className="flex-1 p-1.5 bg-white border border-slate-200 rounded text-[11px] text-slate-600 outline-none focus:border-slate-400"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveExcluded(item.id, i)}
                                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                                          aria-label="Remove not-included line"
                                        >
                                          <span className="material-symbols-outlined text-sm" aria-hidden="true">close</span>
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <label className="block">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Timeline</span>
                                  <input
                                    type="text"
                                    value={item.timeline ?? ''}
                                    onChange={(e) => handleUpdateAnswerText(item.id, 'timeline', e.target.value)}
                                    className="mt-1 w-full p-1.5 bg-white border border-slate-200 rounded text-[11px] text-slate-800 outline-none focus:border-slate-400"
                                  />
                                </label>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals & Notes Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Your private notes (never printed)
                </label>
                <textarea
                  rows={4}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-800 outline-none focus:border-slate-900"
                  placeholder="Only you see these."
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex justify-between text-slate-600 font-semibold">
                  <span>Subtotal:</span>
                  <span className="font-mono font-bold text-slate-900">${money(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 font-semibold">
                  <span>Discount (%):</span>
                  <NumberField
                    min={0}
                    max={100}
                    value={formDiscount}
                    onValue={setFormDiscount}
                    className="w-20 p-1 bg-white border border-slate-300 rounded text-right font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="flex justify-between items-center text-slate-600 font-semibold">
                  <span>Sales / Service Tax (%):</span>
                  {/* step="any" because real tax rates have cents in them —
                      8.25 in Texas, 7.375 in parts of New York. */}
                  <NumberField
                    min={0}
                    max={30}
                    value={formTax}
                    onValue={setFormTax}
                    className="w-20 p-1 bg-white border border-slate-300 rounded text-right font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-base font-display font-black text-slate-900">
                  <span>Grand Total:</span>
                  <span className="text-xl text-emerald-700 font-mono">${money(grandTotal)}</span>
                </div>
              </div>
            </div>

            {saveError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">error</span>
                <span>{saveError}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => { setSaveError(null); setIsCreatingNew(false); }}
                className="px-5 py-3 bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-[#0f172a] text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-800 shadow-lg flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">save</span>
                Save & View Printable Invoice
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Saved Owner Invoices Directory */}
      <section className="bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden">
        <div className="p-4 md:p-6 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-blue-400">
              Invoice Directory
            </div>
            <h2 className="font-display font-black text-xl pt-0.5">
              Saved invoices ({invoices.length})
            </h2>
          </div>
          <button
            onClick={handleStartNewInvoice}
            className="px-4 py-2 bg-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-blue-500 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">add</span>
            New Invoice
          </button>
        </div>

        {invoices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <span className="material-symbols-outlined text-4xl text-slate-400" aria-hidden="true">receipt_long</span>
            <h3 className="font-display font-bold text-base text-slate-800">No Owner Invoices Created Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Click 'Create Invoice' above or select a preset/bundle from the pricing matrix above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-[10px] tracking-wider text-slate-500">
                  <th className="p-4">Invoice #</th>
                  <th className="p-4">Client / Recipient</th>
                  <th className="p-4">Issue / Due Date</th>
                  <th className="p-4">Items Count</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-900">
                      {inv.id}
                      {inv.isOwnerOnly && (
                        <span className="block text-[9px] font-bold text-amber-700 uppercase">Owner Only</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{billedTo(inv).name}</div>
                      <div className="text-[11px] text-slate-500">{billedTo(inv).company}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{inv.issueDate}</div>
                      <div className="text-[11px] text-slate-500">Due: {inv.dueDate}</div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">
                      {inv.lineItems ? inv.lineItems.length : 0} line items
                    </td>
                    <td className="p-4 font-display font-black text-sm text-slate-900">
                      ${money((inv.totalAmount || 0))}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        inv.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inv.status === 'Issued'
                          ? 'bg-blue-100 text-blue-800'
                          : inv.status === 'Internal Audit'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {inv.status === 'Internal Audit' ? 'My records' : inv.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => setShowPrintModal(inv)}
                        className="p-1.5 text-blue-700 hover:bg-blue-50 rounded"
                        title="View & Print Official Invoice"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">print</span>
                      </button>
                      <button
                        onClick={() => handleEditInvoice(inv)}
                        className="p-1.5 text-slate-700 hover:bg-slate-200 rounded"
                        title="Edit Invoice"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteInvoice(inv.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        title="Delete Invoice"
                      >
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/*
        Printable Invoice Modal.

        The overlay scrolls and the card is centred horizontally only. That is
        deliberate. This used to be one element carrying both
        `flex items-center` and `overflow-y-auto`, and those two do not
        co-operate: once the invoice grows taller than the window, centring
        pushes the top of the card above the scroll container's origin, where no
        amount of scrolling can reach it. Measured on a full invoice, scrollTop
        was already 0 and the card started at -596px.

        Everything in that lost strip is the action bar — Print / Save PDF and
        Close. So a long invoice opened its own preview and then trapped the
        owner inside it: unable to print the thing they had just made, unable to
        dismiss it. The more itemised the invoice, the worse it got — which is
        the direction this whole portal has been moving.
      */}
      {showPrintModal && (
        <div className="print-sheet fixed inset-0 z-[100] overflow-y-auto p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full mx-auto my-8 p-6 md:p-10 border border-slate-300 shadow-2xl relative">
            {/* Action Bar */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6 print:hidden">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider rounded">
                  Invoice preview
                </span>
                <span className="font-mono text-xs font-bold text-slate-700">#{showPrintModal.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-[#0f172a] text-white font-bold text-xs uppercase tracking-wider rounded-lg hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-md"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">print</span>
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setShowPrintModal(null)}
                  aria-label="Close invoice preview"
                  title="Close invoice preview"
                  className="p-2 text-slate-500 hover:text-slate-900"
                >
                  <span className="material-symbols-outlined text-2xl" aria-hidden="true">close</span>
                </button>
              </div>
            </div>

            {/* Invoice Print Layout */}
            <div className="space-y-6 text-slate-900">
              {/* Top Studio Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b-2 border-slate-900 pb-6">
                <div>
                  <div className="flex items-center gap-3 pb-1.5 text-2xl font-display font-black tracking-tight text-slate-950 uppercase">
                    <img src="/brand/meridian-mark-ads.png" alt="" width={40} height={40} className="w-10 h-10 object-contain" />
                    MERIDIAN INTERFACE
                  </div>
                  <div className="text-xs font-bold text-slate-600 tracking-wider">
                    WEBSITES, VIDEO ADS AND LIVE DIGITAL CARDS
                  </div>
                  <div className="text-xs text-slate-500 pt-2 leading-relaxed font-body">
                    Texas, United States<br />
                    Phone: <span className="font-semibold text-slate-900">281-882-9198</span><br />
                    Email: <span className="font-semibold text-slate-900">otis@meridianinterface.com</span><br />
                    Web: <span className="font-semibold text-slate-900">meridianinterface.com</span>
                  </div>
                </div>

                <div className="text-left sm:text-right space-y-1">
                  <div className="inline-block px-3 py-1 bg-slate-950 text-white text-xs font-black uppercase tracking-widest rounded">
                    {showPrintModal.status === 'Draft' ? 'Draft invoice' : 'Invoice'}
                  </div>
                  <div className="font-mono font-black text-xl text-slate-900 pt-1">
                    {showPrintModal.id}
                  </div>
                  <div className="text-xs text-slate-600 font-semibold">
                    Issued: {shortDate(showPrintModal.issueDate)}
                  </div>
                  <div className="text-xs text-slate-600 font-semibold">
                    Due: {shortDate(showPrintModal.dueDate)}
                  </div>
                  {showPrintModal.status === 'Paid' && (
                    <div className="pt-1">
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 text-[11px] font-bold uppercase tracking-wider rounded-full">
                        Paid
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bill To Info */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Billed to
                </div>
                <div className="font-display font-bold text-sm text-slate-950">{billedTo(showPrintModal).name}</div>
                {billedTo(showPrintModal).company && <div className="text-slate-700 font-semibold">{billedTo(showPrintModal).company}</div>}
                {billedTo(showPrintModal).contact && <div className="text-slate-600 pt-1">{billedTo(showPrintModal).contact}</div>}
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-3">Category</th>
                      <th className="p-3">What you are getting</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {showPrintModal.lineItems && showPrintModal.lineItems.map(ensureAnswer).map((item, idx) => (
                      <tr key={idx} className="align-top hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800 whitespace-nowrap">{clientTag(item.category)}</td>
                        <td className="p-3 text-slate-900">
                          <div className="font-bold">{clientTitle(item.description)}</div>
                          {item.summary && (
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{item.summary}</p>
                          )}

                          {/* The itemised breakdown. A client looking at a
                              four-figure line should be able to see the things
                              they are buying, not infer them from a sentence. */}
                          {item.deliverables && item.deliverables.filter(Boolean).length > 0 && (
                            <>
                            {item.explainerId && (
                              <span className="mt-2 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                What's included
                              </span>
                            )}
                            <ul className="mt-2 space-y-1">
                              {item.deliverables.filter(Boolean).map((d, i) => (
                                <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-slate-600">
                                  <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                                  <span>{d}</span>
                                </li>
                              ))}
                            </ul>
                            </>
                          )}

                          {item.excluded && item.excluded.filter(Boolean).length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-100">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Not included
                              </span>
                              <ul className="mt-1 space-y-0.5">
                                {item.excluded.filter(Boolean).map((d, i) => (
                                  <li key={i} className="text-[11px] leading-relaxed text-slate-500">
                                    {d}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.timeline && (
                            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                              <span className="font-bold text-slate-600">Timeline: </span>
                              {item.timeline}
                            </p>
                          )}
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-slate-800">{item.quantity}</td>
                        <td className="p-3 text-right font-mono text-slate-800 whitespace-nowrap">${money(item.rate)}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-950 whitespace-nowrap">${money(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="flex justify-end pt-2">
                <div className="w-full sm:w-72 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600 font-semibold">
                    <span>Subtotal:</span>
                    <span className="font-mono text-slate-950">${money((showPrintModal.subtotal || 0))}</span>
                  </div>
                  {showPrintModal.discountPercentage > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount ({showPrintModal.discountPercentage}%):</span>
                      <span className="font-mono">-${money(cents((showPrintModal.subtotal * showPrintModal.discountPercentage) / 100))}</span>
                    </div>
                  )}
                  {showPrintModal.taxPercentage > 0 && (
                    <div className="flex justify-between text-slate-600 font-semibold">
                      <span>Tax ({showPrintModal.taxPercentage}%):</span>
                      <span className="font-mono">+${money(cents(((showPrintModal.subtotal - cents((showPrintModal.subtotal * showPrintModal.discountPercentage) / 100)) * showPrintModal.taxPercentage) / 100))}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-300 flex justify-between font-display font-black text-sm text-slate-950">
                    <span>{showPrintModal.status === 'Paid' ? 'Total paid' : 'Total due'}</span>
                    <span className="font-mono text-base text-slate-950">${money((showPrintModal.totalAmount || 0))}</span>
                  </div>
                </div>
              </div>

              {/* Notes & Footer */}
              {showPrintModal.notes && (
                <div className="print:hidden bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Your private notes. Not printed.
                  </div>
                  <div className="font-mono text-slate-800 leading-relaxed italic">
                    "{showPrintModal.notes}"
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500 space-y-1">
                {showPrintModal.status === 'Issued' && (
                  <p className="text-slate-700">To pay, use the &ldquo;How to pay&rdquo; details sent with this invoice. Put your business name and {showPrintModal.id} in the payment note.</p>
                )}
                <p className="font-bold text-slate-700">Thank you for your business.</p>
                <p>Questions? Call 281-882-9198 or email otis@meridianinterface.com</p>
              </div>
            </div>
          </div>
        </div>
      )}
      </>
      )}

      {pendingDelete && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 z-[90] flex items-center gap-4 rounded-xl bg-slate-900 text-white pl-4 pr-2 py-2 shadow-xl text-sm max-w-[calc(100vw-2rem)]"
        >
          <span>Invoice #{pendingDelete.invoice.id} deleted</span>
          <button
            type="button"
            onClick={undoDeleteInvoice}
            className="min-h-11 px-4 rounded-lg bg-white text-slate-900 font-bold hover:bg-slate-100"
          >
            Undo
          </button>
        </div>
      )}
    </main>
  );
};
