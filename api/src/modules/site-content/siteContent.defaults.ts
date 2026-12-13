export const DEFAULT_SITE_CONTENT = {
  hero: {
    badgeText: '60% OFF ALL PLANS · MONTHLY & LIFETIME AVAILABLE',
    headlineBefore: 'Power your ',
    headlineHighlight: 'E-commerce',
    headlineAfter: ' & POS in one smart platform',
    subtitle:
      'Launch a high-converting mobile-first online store synced in real time with your cloud POS and inventory. Built by Hike London for growing retail, beauty, food, and catering brands.',
    primaryCtaLabel: 'Book a Free Demo',
    secondaryCtaLabel: 'Explore 60% OFF Pricing',
    salesMetric: '£6,420.00',
    conversionMetric: '+32.4% online conversion lift',
    ordersMetric: '118 orders',
    clickCollectMetric: '34 ready',
  },
  logoStrip: {
    heading: 'Trusted by Leading E-commerce & Enterprise Clients',
  },
  valueProps: [
    {
      title: 'High-converting E-commerce storefront',
      description:
        'Launch a fast, mobile-friendly online store with 15+ modern templates, instant checkout, Click & Collect, and built-in promotions.',
    },
    {
      title: 'Real-time omnichannel inventory',
      description:
        'Every online order and in-store POS sale updates one live stock hub instantly, eliminating overselling across every channel.',
    },
    {
      title: 'Unified loyalty & smart growth',
      description:
        'Keep shoppers coming back with automated points, VIP discounts, digital gift cards, and flexible Monthly or Lifetime ownership.',
    },
  ],
  featureEcommerce: {
    badgeText: 'Flagship E-commerce Suite',
    heading: 'Turn online traffic into loyal repeat orders',
    description:
      'The Hike London E-commerce platform gives you rapid storefront deployment with conversion-tested designs, live stock synchronization, and zero monthly transaction markups. Available as a standalone Only E-commerce subscription or One-Time Lifetime package.',
    bullets: [
      'Seamless one-page checkout that supports promo codes and cuts cart abandonment',
      '15+ modern responsive storefront designs tailored for Beauty, Food, Catering, and Retail',
      'Real-time inventory sync with Click & Collect to prevent overselling across channels',
      'Complete storefront control to manage products, orders, customers, and insights',
    ],
    ctaLabel: 'Watch E-commerce Demo & Screenshots',
    promoCodeLabel: 'PROMO CODE: HIKE10 (-10%)',
    launchOfferLabel: '£50/mo or £370 Lifetime One-Time',
  },
  featureInventory: {
    heading: 'Smarter inventory management',
    description:
      'Stay ahead of demand with one connected system. Manage complex inventory and sell across your E-commerce website, multiple stores, eBay, and Amazon while keeping product data accurate everywhere.',
    bullets: [
      'Instant clarity over on-hand, allocated, and incoming stock across every branch',
      'Create single items, size and shade variants, services, and bundled collections',
      'Stock takes, purchase orders, transfers, and web fulfilment from one dashboard',
    ],
    ctaLabel: 'Explore Inventory demo video & screenshots →',
  },
  statsStrip: [
    { target: 40, decimals: 0, suffix: '', label: 'hours saved monthly' },
    { target: 1, decimals: 0, suffix: '', label: 'unified E-commerce & POS suite' },
    { target: 1.5, decimals: 1, suffix: 'm+', label: 'orders processed seamlessly' },
  ],
  featurePos: {
    heading: 'Do more with your POS',
    description:
      'Intuitive Point of Sale gives store staff everything needed to run the shop floor smoothly: live pricing and stock lookups synced directly to your E-commerce store, fast exchanges and refunds, promotions, loyalty rewards, and gift cards.',
    bullets: [
      'Eliminate long queues by ringing up sales anywhere on the shop floor with cloud POS',
      'Onboard new staff in minutes with a clean, touch-first register interface',
      'Boost repeat visits with automated loyalty points, VIP pricing, and digital receipts',
    ],
    ctaLabel: 'Explore Point of Sale demo video & screenshots →',
  },
  ctaBanner: {
    badgeText: 'Smart Technology · Stronger Business',
    heading: 'Ready to launch with Hike London?',
    description:
      'Claim 60% OFF across our Monthly Subscription and One-Time Lifetime E-commerce, Inventory, and POS packages.',
    buttonLabel: 'Schedule Your Walkthrough',
  },
  contactFooter: {
    tagline:
      'Smart E-commerce storefronts, cloud POS, and real-time inventory engineered for modern retail, beauty, food, and catering brands.',
    phone: '+44 7778 607131',
    email: 'info@hikelondon.uk',
    address: 'White Horse Road, London, United Kingdom, E1 0ND',
    hours: 'Mon to Fri 09:00 to 18:00 · Sat 11:00 to 17:00',
    facebookUrl: 'https://www.facebook.com/hikelondonlimited',
    copyrightText: '© 2026 Hike London · Smart Technology, Stronger Business. All rights reserved.',
  },
  featuredVideo: {
    title: 'See Hike London in Action',
    subtitle:
      'Watch a quick walkthrough of how our unified E-commerce storefront, cloud POS, and live inventory work together.',
    youtubeUrl: '',
  },
};

export type SiteContentKey = keyof typeof DEFAULT_SITE_CONTENT;
export const SITE_CONTENT_KEYS = Object.keys(DEFAULT_SITE_CONTENT) as SiteContentKey[];
