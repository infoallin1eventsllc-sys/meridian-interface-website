import { ServiceDetail, PortfolioItem, Appointment, Testimonial } from '../types';

/*
 * Images the app reaches for by name.
 *
 * The service and portfolio images are deliberately empty. Otis is designing
 * his own, and until they exist a blank is the honest state: ImageWithFallback
 * renders a branded panel carrying the item's icon and category, which reads as
 * designed rather than broken and costs no network request.
 *
 * Two ways to fill them. Photo Control in the owner portal publishes an image
 * to every visitor without touching the code. Or drop a file in
 * public/images/work/ and put its path here.
 */
export const HOTLINK_IMAGES = {
  globalEarthBg: '/images/hero-earth.jpg',
  // The service cards show the products Meridian actually built — the same
  // screenshots the portfolio uses — not concept renders. A service card that
  // shows a fictional client's dashboard says less than one that shows the
  // studio's own. FinSight and then the Analytics Hub were the dashboard here;
  // both were taken off the site (13 Oct). The card reads "Data Analyst, CRM &
  // Financial Dashboards", so it shows the Meridian CRM's invoices screen.
  webDesign: '/images/portfolio/outburst-people.jpg',
  // Was the private-banking concept, removed 17 Sep. The studio has no
  // app-design PRODUCT to show, so this is the nearest true thing: the frame
  // shop's own site photographed on a phone, which is real work and really is
  // a mobile interface. Swap it the day an actual app ships.
  appDesign: '/images/portfolio/frame-shop-mobile.jpg',
  dashboardDesign: '/images/portfolio/meridian-crm-invoices.jpg',
  // Not agentic-tech-stack.jpg: that is the Stack Planner section's own
  // picture on the home page, and the card sat directly above it. A workflow
  // running is also the truer picture of "tools wired together".
  techStack: '/images/portfolio/agentic-tech-stack-workflow.jpg',
  // Fog City Roasters is the studio's brand-identity work: the cut-paper logo
  // and the coffee bags (redone 1 Jan 2027).
  logoDesign: '/images/portfolio/fog-city-card.jpg',
  // The studio's own work for the two products local businesses buy most:
  // the Meridian commercial's poster frame, and Otis's own live card.
  videoAds: '/card/video/card-d.jpg',
  liveCards: '/card/share-card.jpg',
  fullPackage: '/images/portfolio/meridian-crm.jpg',
};

export const SERVICES: ServiceDetail[] = [
  {
    id: 'web_design',
    title: 'Custom Web Design & Development',
    categoryName: 'Web Development',
    explainerId: 'exp_web_business',
    // A client wanting one page and a client wanting twelve were clicking the
    // same card. Asking here means the reply they get describes the site they
    // actually want, and the invoice starts on the right tier.
    sizes: [
      { id: 'landing', label: 'One page',       hint: 'A single landing page',                explainerId: 'exp_web_landing' },
      { id: 'small',   label: '3 to 7 pages',   hint: 'A standard business site',             explainerId: 'exp_web_business' },
      { id: 'large',   label: '8 to 12 pages',  hint: 'Several services or locations', explainerId: 'exp_web_large' },
      { id: 'app',     label: 'More than a website', hint: 'Logins, dashboards, an application', explainerId: 'exp_web_app' },
    ],
    duration: '1 - 3 Weeks',
    icon: 'language',
    summary: 'A website that looks sharp on every phone, with your number and a way to book or ask for a quote on every screen',
    description: 'We build websites for local businesses that load fast, show your work in big clear photos and make it easy to call, book or ask for a quote. Anything from a single page to a full site with online orders.',
    features: [
      'Custom design that works on every screen',
      'Fast loading and set up for Google',
      'Edit your own content',
      'Online store and payments',
      'Smooth animations'
    ],
    image: HOTLINK_IMAGES.webDesign
  },
  {
    id: 'video_ads',
    title: 'Video Ads for Social Media',
    categoryName: 'Video Ads',
    explainerId: 'exp_video_ad',
    duration: '3 - 7 Days',
    icon: 'movie',
    summary: 'Short video ads made from your own photos and brand, ready for Instagram, Facebook, TikTok and YouTube',
    description: 'Short video ads that stop the scroll and send people to you. Built from your own photos, logo and words, set to licensed music that fits your trade, and delivered in every shape each app needs.',
    features: [
      'Made from your own photos, logo and colors',
      'Licensed music that fits your business',
      'Every social shape: Reels and TikTok, feed, square and YouTube',
      'Your phone number and one clear call to action',
      'New ads each month on a monthly plan'
    ],
    image: HOTLINK_IMAGES.videoAds
  },
  {
    id: 'live_cards',
    title: 'Live Digital Business Cards',
    categoryName: 'Live Digital Cards',
    explainerId: null,
    duration: '2 - 5 Days',
    icon: 'contactless',
    summary: 'A business card that opens on any phone with your video ad playing and one-tap call, book, map and save buttons',
    description: 'A live business card page that opens from a link, a text or a QR code. Your video ad plays on it, and customers can call, email, book, get directions, follow you or save your contact in one tap.',
    features: [
      'Your video ad playing on the card',
      'One tap to call, email, book, map or save your contact',
      'Your social pages and reviews',
      'A QR code for your counter, truck or flyers',
      'Update it any time without reprinting'
    ],
    image: HOTLINK_IMAGES.liveCards
  },
  {
    id: 'dashboards',
    title: 'Data Analyst, CRM & Financial Dashboards',
    categoryName: 'Analytics & CRM Dashboards',
    explainerId: 'exp_web_app',
    duration: '1 - 3 Weeks',
    icon: 'analytics',
    summary: 'Dashboards that show your sales, customers and money in one place',
    description: 'See your business at a glance. We build dashboards for your sales, customers and money, with clean charts that update on their own.',
    features: [
      'Clear charts for your numbers',
      'Sales pipeline and leads',
      'Revenue, profit and key numbers',
      'Filter and export your data',
      'Live data from your tools'
    ],
    image: HOTLINK_IMAGES.dashboardDesign
  },
  {
    id: 'app_design',
    title: 'Mobile App Design & Development',
    categoryName: 'iOS & Android Apps',
    explainerId: 'exp_bundle_enterprise',
    duration: '2 - 4 Weeks',
    icon: 'phone_iphone',
    summary: 'iPhone and Android apps that are simple to use and look sharp',
    description: 'We turn your app idea into a working iPhone and Android app. You see the screens and a clickable prototype first, then we build it and publish it to the app stores.',
    features: [
      'iPhone and Android screen design',
      'A clickable prototype before we build',
      'One app for both iPhone and Android',
      'Sign in and push notifications',
      'Published to the App Store and Google Play'
    ],
    image: HOTLINK_IMAGES.appDesign
  },
  {
    id: 'tech_stack',
    title: 'Your Business Tech Stack, Chosen and Connected',
    categoryName: 'Systems & Integration',
    explainerId: 'exp_tech_stack',
    duration: '3 - 8 Weeks',
    icon: 'account_tree',
    summary: 'Your website, bookings, payments, CRM and email, chosen for how you work and connected so they share information on their own',
    description: 'A "tech stack" just means the tools your business runs on and how they talk to each other. Most small businesses end up with four or five that do not, so the same customer detail gets typed in three times and something always gets missed. We map how you actually work, choose tools that fit that, and connect them so a booking becomes a calendar entry, an invoice and a reminder without anyone typing it twice. You own the setup, so there is no monthly fee that grows every time you hire.',
    features: [
      'A map of how work moves through your business today, before anything is bought',
      'Tools that fit how you work',
      'Website, bookings, payments, CRM and email connected so nothing is typed twice',
      'One dashboard for the numbers you check daily',
      'Written down, so the next person you hire can follow it'
    ],
    image: HOTLINK_IMAGES.techStack
  },
  {
    id: 'logo_brand',
    title: 'Logo Design & Visual Identity',
    categoryName: 'Branding & Graphics',
    explainerId: 'exp_logo_suite',
    duration: '3 - 7 Days',
    icon: 'draw',
    summary: 'A logo people remember, plus a simple guide for using your brand everywhere',
    description: 'A brand people remember. We design your logo, colors, fonts and the rules for using them so your business stands out.',
    features: [
      'Every logo file you need (SVG, AI, EPS, PNG)',
      'Several logo ideas to choose from',
      'Brand guide and colors',
      'Fonts that match',
      'Business cards and social media kit'
    ],
    image: HOTLINK_IMAGES.logoDesign
  },
  {
    id: 'full_package',
    title: 'Full Studio Design Bundle',
    categoryName: 'Web + App + Dashboard + Brand',
    explainerId: 'exp_full_package',
    duration: '3 - 5 Weeks',
    icon: 'workspace_premium',
    summary: 'Website, app, dashboard and brand, designed together so everything matches',
    description: 'Website, app, dashboards and brand designed together so everything matches. One package for new and growing businesses.',
    features: [
      'Website designed and launched',
      'App design and prototype',
      'Custom CRM and dashboards',
      'Logo and brand kit',
      'Priority appointments'
    ],
    image: HOTLINK_IMAGES.fullPackage
  }
];

// Concept / sample work — capability demonstrations, not delivered client engagements.
// `client` holds the target sector, not a real customer name. Replace with real case
// studies (and add measurable outcomes) once they are available.
/**
 * The tech stack service is written differently on purpose.
 *
 * "Tech stack" is our phrase, not the client's. Nobody wakes up wanting one —
 * they want to stop re-typing the same booking into three places. So the copy
 * leads with the day it fixes and lets the term arrive afterwards, defined.
 */
export const PORTFOLIO: PortfolioItem[] = [
  // Otis, 31 Dec 2026: the websites lead, in this order: Outburst, Big Boy Subs, The Frame Shop.
  {
    id: 'p6',
    title: 'Outburst',
    explainerId: 'exp_ecommerce',
    category: 'web_design',
    categoryLabel: 'Online Store',
    client: 'Clothing Brand',
    year: '2026',
    demo: '/demos/outburst/',
    image: '/images/portfolio/outburst-card.jpg',
    gallery: [
      { src: '/images/portfolio/outburst.jpg', caption: 'The first screen: one jacket, one big idea and the price tag' },
      { src: '/images/portfolio/outburst-film.jpg', caption: 'Scrolling plays the film: the jacket bursts open and people wear it' },
      { src: '/images/portfolio/outburst-people.jpg', caption: 'Four people, four colors, each with height, size and a button to that jacket' },
      { src: '/images/portfolio/outburst-poster.jpg', caption: 'The poster maker: shoppers put their own word behind the jacket' },
      { src: '/images/portfolio/outburst-buy.jpg', caption: 'Color, size, a size finder and how many are left' },
      { src: '/images/portfolio/outburst-checkout.jpg', caption: 'Checkout in two short steps. A demonstration, so nothing is charged' },
      { src: '/images/portfolio/outburst-owner.jpg', caption: 'The owner\'s side: every order, stock by size and new products' },
    ],
    summary: 'A launch page for a clothing brand with one jacket to sell. Scrolling plays a film: the jacket bursts open, changes color and lands on four people. Shoppers find their size and check out in two short steps, and the owner sees the order arrive and the stock drop. It is a demonstration, so nothing gets charged.',
    highlights: ['Film that plays as you scroll', 'Checkout in two short steps', 'Orders and stock for the owner'],
  },
  {
    id: 'p4',
    title: 'Big Boy Subs',
    explainerId: 'exp_web_business',
    category: 'web_design',
    categoryLabel: 'Restaurant Website',
    client: 'Food & Beverage',
    year: '2026',
    demo: '/demos/big-boy-subs/',
    image: '/images/portfolio/big-boy-subs-cover.jpg',
    gallery: [
      { src: '/images/portfolio/big-boy-subs-cover.jpg', caption: 'The whole visit on a phone: build it, pick it, check out' },
      { src: '/images/portfolio/big-boy-subs-build.jpg', caption: 'The sub builder: choose the bread, meat and cheese and watch the sub stack up' },
      { src: '/images/portfolio/big-boy-subs-picks.jpg', caption: 'Top picks, each with its photo, price and one button' },
      { src: '/images/portfolio/big-boy-subs-order.jpg', caption: 'The order, with chips, drinks and cookies offered before checkout' },
      { src: '/images/portfolio/big-boy-subs-catering.jpg', caption: 'The catering planner works out the platters from the headcount' },
    ],
    summary: 'A one-page website for a seaside sandwich shop. Visitors build a sub and watch it stack up, add sides, choose pickup or delivery and see the total. It also has a catering planner and three shops with live hours. A button shows business owners what each part does for them. It is a demonstration, so nothing gets charged.',
    highlights: ['Sub that builds as you choose', 'Full order with sides and total', 'Catering planner'],
  },
  {
    id: 'p2',
    title: 'The Frame Shop',
    explainerId: 'exp_web_business',
    category: 'web_design',
    categoryLabel: 'Trade Business Website',
    client: 'Motorcycle Service',
    year: '2026',
    demo: '/demos/frame-shop/',
    image: '/images/portfolio/frame-shop.jpg',
    gallery: [
      { src: '/images/portfolio/frame-shop.jpg', caption: 'The shop front page: what it does, and one way in' },
      { src: '/images/portfolio/frame-shop-booking.jpg', caption: 'Booking an inspection: the bike, the symptom, a time slot' },
      { src: '/images/portfolio/frame-shop-work.jpg', caption: 'Case studies, each with the measurement before and after' },
    ],
    summary: 'A working site for a motorcycle frame and alignment shop. It explains each service in plain terms, shows real laser measurements before and after and gives every booking a ticket number. The shop tracks each job and takes payment at the counter from the back office.',
    highlights: ['Booking issues a real ticket number', 'Case studies show the measurement', 'Counter till and job tracking']
  },
  {
    id: 'p10',
    title: 'Tech Stack for Growing Businesses',
    explainerId: 'exp_tech_stack',
    category: 'systems',
    categoryLabel: 'Business Systems',
    client: 'Meridian Interface',
    // Built, running, and used with clients — so it says so, and the picture is
    // a screenshot of the real thing rather than an empty frame.
    year: '2026',
    demo: '/demos/stack-planner/',
    image: '/images/portfolio/agentic-tech-stack.jpg',
    // The studio showreel used to play here. It was removed on 18 Sep: it is a
    // general reel across seven products, it never mentions the stack, and the
    // cut in the bucket loses its music a third of the way in. A film that
    // answers a different question than the one being asked is worse than no
    // film - the demo below is the real answer, and it is interactive.
    summary: 'Most growing businesses lose hours chasing leads, answering customers and keeping their posts going. This system does that work for you, sends nothing until you approve it and puts the whole week on one page every Monday.',
    highlights: ['Works while you are on a job', 'Nothing goes out without your yes', 'You own it with no fee per user'],
  },
  {
    id: 'p11',
    title: 'Meridian Interface Drone Command',
    explainerId: 'exp_web_app',
    category: 'dashboards',
    categoryLabel: 'Operations Console',
    client: 'Meridian Interface',
    // A working product, not a mock-up: the hosted copy runs on sample data, and
    // the same build flies real ArduPilot and PX4 aircraft over Bluetooth, a
    // radio or the network. The guided tour (?tour) walks a visitor through it.
    year: '2026',
    demo: '/demos/drone-command/?tour',
    image: '/images/portfolio/drone-command.jpg',
    gallery: [
      { src: '/images/portfolio/drone-command.jpg', caption: 'Overview: the fleet rendered live in 3D' },
      { src: '/images/portfolio/drone-command-aircraft.jpg', caption: 'The aircraft, rendered live in the browser, its gimbal camera holding the horizon' },
      { src: '/images/portfolio/drone-command-show.jpg', caption: 'Light show conductor for 100 to 500 aircraft' },
      { src: '/images/portfolio/drone-command-survey.jpg', caption: 'Site survey: the drone scans the venue in daylight, and its digital plan lights up on the ground' },
      { src: '/images/portfolio/drone-command-health.jpg', caption: 'Aircraft health that names the failing part' },
      { src: '/images/portfolio/drone-command-control.jpg', caption: 'Control one aircraft or the whole fleet' },
      { src: '/images/portfolio/drone-command-compliance.jpg', caption: 'FAA compliance: certificates, waivers and Remote ID in one place' },
    ],
    summary: 'One console for drone light shows, site surveys and overnight security. It flies real ArduPilot and PX4 aircraft, names the failing part before a flight goes wrong and keeps a record of every flight that cannot be changed. It runs on a laptop, tablet or phone.',
    highlights: ['Runs live 3D shows for 100 to 500 aircraft', 'Survey measurements from the map', 'Aircraft health that names the failing part'],
  },
  {
    // Haven replaced FinSight here on 11 Oct (Otis's call). A new id, not p7:
    // p7 still carries a Photo Control upload of FinSight in
    // settings.image_overrides, which would cover Haven's own pictures.
    id: 'p12',
    title: 'Haven',
    explainerId: 'exp_web_app',
    category: 'systems',
    categoryLabel: 'AI Home System',
    client: 'Meridian Interface',
    year: '2026',
    demo: '/demos/haven/',
    image: '/images/portfolio/haven-ai-home.jpg',
    gallery: [
      { src: '/images/portfolio/haven-ai-home.jpg', caption: 'The Haven website opens on its film: the home drawn in light before it is built' },
      { src: '/images/portfolio/haven-ai-home-screens.jpg', caption: 'Ten panel screens, each made for a different room, with the live panel beside them' },
      { src: '/images/portfolio/haven-ai-home-package.jpg', caption: 'The security package: cameras, doorbell, locks and sensors on one panel, phone and watch' },
      { src: '/images/portfolio/haven-ai-home-glass.jpg', caption: 'The Glass screen: the time, what Haven has noticed, the house, and a line to talk to it' },
      { src: '/images/portfolio/haven-ai-home-wallpaper.jpg', caption: 'Wallpaper in the Vivid finish: every control, room by room, over a picture of the home' },
      { src: '/images/portfolio/haven-ai-home-security.jpg', caption: 'Security console: doors, locks and the main water shutoff, with the cameras (sample pictures)' },
    ],
    summary: 'The full Haven website and its live control panel. Haven is an AI agent that runs a home\'s lights, climate, water, garage and locks. It learns how the family likes things and asks before doing anything risky. The site includes ten wall panel screens, a guided tour, security plans and a booking form. In this demo a simple command reader answers. The full AI agent runs on the home\'s own server.',
    highlights: ['Asks before anything risky, like opening the garage', 'Ten screens for different rooms', 'Type "goodnight" or "I\'m cold" to try it']
  },
  {
    id: 'p8',
    title: 'Meridian CRM',
    explainerId: 'exp_web_app',
    category: 'dashboards',
    categoryLabel: 'CRM Dashboard',
    client: 'Meridian Interface',
    // The studio's own desk, built and in daily use. The hosted copy keeps its
    // data in the visitor's browser, so anyone can click through it.
    year: '2026',
    demo: '/demos/meridian-crm/',
    image: '/images/portfolio/meridian-crm.jpg',
    gallery: [
      { src: '/images/portfolio/meridian-crm.jpg', caption: 'Overview: pipeline, money in and out, and what happened today' },
      { src: '/images/portfolio/meridian-crm-leads.jpg', caption: 'Leads funnel: every enquiry with its value and stage' },
      { src: '/images/portfolio/meridian-crm-invoices.jpg', caption: 'Invoices: sent, paid, overdue, and a receipt on mark-paid' },
      { src: '/images/portfolio/meridian-crm-kanban.jpg', caption: 'Kanban board: the week’s work, dragged between columns' },
    ],
    summary: 'Everything a small studio runs on in one place. Leads, clients, projects, invoices and software costs, plus a copilot that checks the live numbers before it answers. A privacy switch blurs every name and number when you share your screen.',
    highlights: ['Privacy mode for screen sharing', 'Copilot checks the live numbers', 'One owner, signed in with Google'],
  },
  {
    // The agent CRM built as a claude.ai artifact (repo: meridian-agent-dashboard).
    // The hosted copy runs on sample data in the visitor's browser and sends
    // nothing anywhere; the shared team workspace and real agent runs need claude.ai.
    id: 'p14',
    title: 'Meridian Agent Dashboard',
    explainerId: 'exp_agent_crm',
    category: 'dashboards',
    categoryLabel: 'Agent CRM',
    client: 'Meridian Interface',
    year: '2026',
    demo: '/demos/agent-dashboard/',
    image: '/images/portfolio/agent-dashboard.jpg',
    video: '/video/agent-dashboard-demo.mp4',
    videoSeconds: 84,
    videoPortrait: '/video/agent-dashboard-demo-vertical.mp4',
    gallery: [
      { src: '/images/portfolio/agent-dashboard.jpg', caption: 'Overview: the pipeline, revenue against last year, and what the agents did' },
      { src: '/images/portfolio/agent-dashboard-pipeline.jpg', caption: 'Pipeline: every opportunity by stage, dragged between columns' },
      { src: '/images/portfolio/agent-dashboard-agents.jpg', caption: 'Agents: what each one is working on, with pause and give-a-task' },
      { src: '/images/portfolio/agent-dashboard-record.jpg', caption: 'A record: stage, heat, next step and one-click agent actions' },
    ],
    summary: 'A CRM where AI agents handle the busywork. They score leads, research accounts and draft follow ups, and nothing changes until a person approves it. It comes with seven layouts ready to go, from sales teams to salons, a shared team workspace and your own branding.',
    highlights: ['Agents suggest, you approve', 'Seven layouts, from sales teams to salons', 'Safe to try, nothing gets sent']
  },
  {
    id: 'p1',
    title: 'CarePulse',
    explainerId: 'exp_web_app',
    category: 'dashboards',
    categoryLabel: 'Healthcare Dashboard',
    client: 'Healthcare',
    year: '2026',
    demo: '/demos/healthcare/',
    image: '/images/portfolio/carepulse.jpg',
    gallery: [
      { src: '/images/portfolio/carepulse.jpg', caption: 'Patient dashboard: today\'s vitals, a live heart trace, and the triage assistant one tap away' },
      { src: '/images/portfolio/carepulse-doctor.jpg', caption: 'Doctor view: the patient file beside a SOAP note worksheet with a drafting assistant' },
      { src: '/images/portfolio/carepulse-triage.jpg', caption: 'Symptom triage: pick symptoms, get an urgency level and questions to ask the doctor' },
      { src: '/images/portfolio/carepulse-vitals.jpg', caption: 'Home monitoring: blood pressure, heart rate, glucose and oxygen, logged and charted' },
    ],
    summary: 'One portal for a practice and its patients. Patients see their vitals, medications, records and bills, book visits, message the care team and check symptoms. Doctors switch to a clinical view with the full patient file, SOAP note drafting, prescriptions and lab trends. Exports to PDF and spreadsheets.',
    highlights: ['Patient and doctor views', 'Symptom triage and SOAP drafting', 'Vitals, records and billing in one place']
  },
  {
    // Added 13 Oct in one of the two slots the Analytics Hub and FinSight left.
    // Source: all-in-1-events-2, branch claude/client-promo-website-5ct9i8;
    // packaged by tools/package-secrets-of-cint.mjs.
    id: 'p13',
    title: 'Secrets of Cint',
    explainerId: 'exp_web_landing',
    category: 'web_design',
    categoryLabel: 'Promotional Website',
    client: 'Candles & Home Fragrance',
    year: '2026',
    demo: '/demos/secrets-of-cint/',
    image: '/images/portfolio/secrets-of-cint.jpg',
    gallery: [
      { src: '/images/portfolio/secrets-of-cint.jpg', caption: 'The front page: a black-and-white film of the real candles behind the headline' },
      { src: '/images/portfolio/secrets-of-cint-scents.jpg', caption: 'Shop by scroll: each scent drifts in on its own, with music and a narrated line' },
      { src: '/images/portfolio/secrets-of-cint-collection.jpg', caption: 'The full collection: candles, room sprays and diffusers, with filters and a cart' },
      { src: '/images/portfolio/secrets-of-cint-signature.jpg', caption: 'The signature candle, with its top, heart and base notes' },
    ],
    summary: 'A single page site for a San Francisco candle house. The opening film is made from the brand\'s own photos, and each scent appears with music and a narrated line as you scroll. It has the full collection with filters, a wishlist, a cart and a private panel where the owner swaps product photos without code.',
    highlights: ['Shop by scroll with narration', 'Opening film from the real products', 'Owner swaps photos without code'],
  },
  {
    // The hiring pipeline API (repo: meridian-hiring-api), live on Vercel with a
    // real database. Unlike the other demos it isn't copied into public/demos:
    // the button opens the running app in a new tab. Each visitor gets a private
    // sample company that is deleted after 24 hours.
    id: 'p15',
    slug: 'meridian-hire',
    title: 'Meridian Interface Hire',
    explainerId: 'exp_hiring_api',
    category: 'systems',
    categoryLabel: 'Hiring Pipeline API',
    client: 'Meridian Interface',
    year: '2026',
    demo: 'https://meridian-hiring-api.vercel.app/',
    image: '/images/portfolio/meridian-hire.jpg',
    video: '/video/meridian-hire-demo.mp4',
    videoSeconds: 97,
    gallery: [
      { src: '/images/portfolio/meridian-hire.jpg', caption: 'The board: every application by stage, with a short guide to try it in two minutes' },
      { src: '/images/portfolio/meridian-hire-candidate.jpg', caption: 'A candidate: details, a move to the next stage, the résumé, and every step on record' },
      { src: '/images/portfolio/meridian-hire-add.jpg', caption: 'Adding a candidate: the same request a careers page sends, with a résumé attached' },
      { src: '/images/portfolio/meridian-hire-docs.jpg', caption: 'Interactive API docs: a developer can try every call, already signed in to the demo' },
      { src: '/images/portfolio/meridian-hire-welcome.jpg', caption: 'What it becomes for a firm: team logins, a careers page, emails and scheduling, reports' },
    ],
    summary: 'The engine behind a recruiting firm\'s hiring. Companies post jobs and candidates apply with a resume. Every step from Applied to Hired is saved and sent securely to the firm\'s software. Each company\'s data stays separate, and a candidate can be deleted on request. It grows into a full hiring system with only the parts a firm needs.',
    highlights: ['A real working back end', 'Sends updates to the firm\'s tools', 'Candidates deleted on request']
  },
  {
    id: 'p5',
    title: 'Fog City Roasters',
    explainerId: 'exp_brand_full',
    category: 'logo_brand',
    categoryLabel: 'Logo & Branding',
    client: 'Retail',
    year: '2026',
    demo: '/demos/fog-city/',
    image: '/images/portfolio/fog-city-card.jpg',
    gallery: [
      { src: '/images/portfolio/fog-city-card.jpg', caption: 'The logo: a bridge, a low sun and fog rising out of a coffee cup, layered like cut paper' },
      { src: '/images/portfolio/fog-city-logo-set.jpg', caption: 'One logo for every job: full color, one color, light, dark and a small icon' },
      { src: '/images/portfolio/fog-city-bags.jpg', caption: 'Three roasts, three colors, one family of bags' },
      { src: '/images/portfolio/fog-city-mug.jpg', caption: 'The brand on a mug and on black bags' },
      { src: '/images/portfolio/fog-city-merch.jpg', caption: 'The merch page: hats, hoodies, T-shirts, mugs, cups and koozies, in any color with any version of the logo' },
      { src: '/images/portfolio/fog-city-film.jpg', caption: 'The website opens above the fog' },
      { src: '/images/portfolio/fog-city-pour.jpg', caption: 'Scrolling makes the cup: beans, espresso, milk' },
      { src: '/images/portfolio/fog-city-cup.jpg', caption: 'Pick a drink and watch the cup fill' },
    ],
    summary: 'A full brand for a coffee roaster, from the logo to the website. The logo puts a bridge inside a coffee cup, and it works on a sign, a receipt or a phone icon. It carries onto coffee bags, a full line of merchandise and a website where scrolling makes the coffee. Customers can order a cup, or pick a hat or hoodie and choose the color and logo. It is a demonstration, so nothing is for sale.',
    highlights: ['Logo that works at any size', 'Coffee bags and merchandise', 'Website you can order from']
  },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'APT-1082',
    clientName: 'Alexander Hayes',
    clientEmail: 'alex.hayes@hayesmedia.co',
    clientPhone: '+1 (555) 234-8901',
    companyName: 'Hayes Media Group',
    serviceType: 'web_design',
    serviceTitle: 'Custom Web Design & Development',
    preferredDate: '2026-08-04',
    preferredTimeSlot: '10:00 AM - 11:00 AM CT',
    budgetRange: 'Not discussed',
    notes: 'Looking to redesign our corporate agency website with modern interactive motion and client intake portal.',
    status: 'Confirmed',
    createdAt: '2026-07-28'
  },
  {
    id: 'APT-1083',
    clientName: 'Samantha Wu',
    clientEmail: 'sam@nexustech.io',
    clientPhone: '+1 (555) 876-1234',
    companyName: 'Nexus Tech',
    serviceType: 'app_design',
    serviceTitle: 'Mobile App Design & Development',
    preferredDate: '2026-08-06',
    preferredTimeSlot: '02:00 PM - 03:00 PM CT',
    budgetRange: 'Not discussed',
    notes: 'Need iOS and Android UI/UX wireframes for our fintech SaaS product launch.',
    status: 'Scheduled',
    createdAt: '2026-07-30'
  }
];

// Testimonials must be real, attributable client quotes — no invented reviews ship here.
// Populate this array once genuine client testimonials (with permission) are available.
export const TESTIMONIALS: Testimonial[] = [];

/*
 * The pricing catalogue used to live here — logo tiers, web scopes, bundles,
 * and the invoice presets, with every rate in them.
 *
 * That was a leak. Anything imported into this app is compiled into the
 * JavaScript every visitor downloads, so the full rate card and the
 * freelancer-vs-boutique-vs-agency comparison could be read straight out of
 * the site's source. No public page rendered any of it, which is precisely why
 * nobody noticed.
 *
 * It lives in the database now and reaches the owner portal through the `owner`
 * edge function, behind the same token that guards the invoices. See
 * src/lib/catalogue.ts. Clients see a price when Otis sends them one.
 */
