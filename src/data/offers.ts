import { ServiceCategory } from '../types';

/*
 * The packages and monthly plans shown on the home page.
 *
 * Prices are Otis's to set. Until he does, `price` stays null and the page says
 * "Price on your quote" instead of inventing a number. Anything written here
 * ships to every visitor's browser, so only put in a price he has approved for
 * the public site.
 */

export interface Offer {
  id: string;
  name: string;
  /** One line on who it is for. */
  forWho: string;
  /** Shown as "From $___" (packages) or "$___ a month" (plans). Null until Otis sets it. */
  price: string | null;
  items: string[];
  /** The service the booking form opens on when this is chosen. */
  service: ServiceCategory;
  featured?: boolean;
}

export const PACKAGES: Offer[] = [
  {
    id: 'starter',
    name: 'Starter',
    forWho: 'You already have a good website and want to be seen more.',
    price: null,
    items: [
      'A live digital card with your video ad playing on it',
      'One video ad in every social shape',
      'A QR code for your counter, truck or flyers',
    ],
    service: 'live_cards',
  },
  {
    id: 'business',
    name: 'Business',
    forWho: 'The full set: a new website, a video ad and a live card that match.',
    price: null,
    items: [
      'A website up to 5 pages, set up for Google',
      'Call, book or quote buttons on every screen',
      'One video ad in every social shape',
      'A live digital card with your ad playing',
    ],
    service: 'web_design',
    featured: true,
  },
  {
    id: 'custom',
    name: 'Custom',
    forWho: 'Bigger work built around how your business runs.',
    price: null,
    items: [
      'Dashboards and CRM for your sales and customers',
      'Online ordering, stores and booking',
      'Apps, logos and brand',
    ],
    service: 'dashboards',
  },
];

export const MONTHLY_PLANS: Offer[] = [
  {
    id: 'care',
    name: 'Care plan',
    forWho: 'Keep your website and card fast, safe and up to date.',
    price: null,
    items: ['Hosting and security', 'Small edits every month', 'Your card kept current'],
    service: 'web_design',
  },
  {
    id: 'ad_of_the_month',
    name: 'Ad of the month',
    forWho: 'Fresh video ads for your specials, seasons and events.',
    price: null,
    items: ['New video ads every month', 'Two versions of each ad, to see which brings more calls', 'Every social shape', 'Your card plays the newest ad'],
    service: 'video_ads',
  },
  {
    id: 'website_subscription',
    name: 'Website subscription',
    forWho: 'A new website with little or nothing up front.',
    price: null,
    items: ['Design, build and hosting in one monthly fee', 'Edits included', '12-month minimum'],
    service: 'web_design',
  },
];
