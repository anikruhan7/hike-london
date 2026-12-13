import { PrismaClient } from '@prisma/client';
import crypto from 'node:crypto';
import {
  DEFAULT_SITE_CONTENT,
  SITE_CONTENT_KEYS,
} from '../src/modules/site-content/siteContent.defaults';

const prisma = new PrismaClient();

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

async function main() {
  console.log('Seeding Hike London database...');

  // Seed default Admin account (upsert so existing custom admin users are preserved)
  const defaultAdminEmail = (process.env.ADMIN_DEFAULT_EMAIL || 'admin@hikelondon.co.uk').toLowerCase();
  const defaultAdminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'HikeLondon@2026';
  await prisma.adminUser.upsert({
    where: { email: defaultAdminEmail },
    update: {},
    create: {
      fullName: 'Hike London Admin',
      email: defaultAdminEmail,
      passwordHash: hashSeedPassword(defaultAdminPassword),
      role: 'ADMIN',
    },
  });

  // Clean existing seedable records in dependency order
  await prisma.posTransactionItem.deleteMany();
  await prisma.posTransaction.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();
  await prisma.blogTag.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.partner.deleteMany();
  await prisma.clientLogo.deleteMany();
  await prisma.demoRequest.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.solution.deleteMany();
  await prisma.industry.deleteMany();

  // 1. Solutions (6 focused modules, E-commerce first; Workshop, POS Hardware & Retail Analytics removed)
  const solutionsData = [
    {
      slug: 'ecommerce',
      title: 'E-commerce',
      tagline: 'High-converting online storefronts synced in real time with every store.',
      summary:
        'Launch a blazing-fast, mobile-first retail website connected directly to your live inventory, pricing rules, and customer loyalty profiles so online traffic turns into loyal repeat orders without overselling.',
      iconName: 'ShoppingBag',
      youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      screenshotsJson: JSON.stringify([
        {
          title: 'Multi-Device Responsive Storefront',
          caption: 'Clean desktop and mobile product grids with live variant swatches, instant search, and contactless checkout.',
          imageUrl: '/images/home/hero-ecommerce.jpg?v=2',
        },
        {
          title: 'Omnichannel E-commerce & Click & Collect',
          caption: 'Frictionless one-page checkout with store pickup, promo codes, Free AI Chatbot, and loyalty point redemption.',
          imageUrl: '/images/home/feature-ecommerce.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Real-time two-way stock synchronization across stores and webstore',
        'Mobile-friendly, SEO-ready storefront with 15+ customizable templates',
        'Streamlined one-page checkout engineered to reduce cart abandonment',
        'Click & Collect fulfillment, promo codes, and unified online/in-store loyalty',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Conversion lift', value: '+32%' },
        { label: 'Oversell errors', value: '0%' },
        { label: 'Click & Collect ready', value: '< 5 min' },
      ]),
      sortOrder: 1,
    },
    {
      slug: 'point-of-sale',
      title: 'Point of Sale',
      tagline: 'Lightning-fast cloud POS built for busy retail counters and mobile selling.',
      summary:
        'Give store teams an intuitive touch-ready POS with live stock lookups, fast billing and invoicing, split payments, loyalty rewards, and instant receipts synced to your E-commerce store.',
      iconName: 'MonitorSmartphone',
      youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      screenshotsJson: JSON.stringify([
        {
          title: 'Touchscreen Boutique Cloud POS',
          caption: 'Fast category tiles, barcode scanning, contactless tap checkout, and VIP discounts on any counter screen.',
          imageUrl: '/images/home/feature-pos.jpg',
        },
        {
          title: 'Customer Loyalty & Digital Receipts',
          caption: 'Identify repeat shoppers in seconds, apply loyalty points or gift cards, and send instant receipts.',
          imageUrl: '/images/home/feature-loyalty.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Process in-store sales, exchanges, and partial refunds in seconds',
        'Mobile tablet checkout anywhere on the shop floor to eliminate queues',
        'Automatic VIP pricing, bundle promotions, and loyalty point accrual',
        'Fast billing, cash & card tracking, and daily sales summaries',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Average checkout speed', value: '12 sec' },
        { label: 'Staff onboarding time', value: '15 min' },
        { label: 'Uptime reliability', value: '99.98%' },
      ]),
      sortOrder: 2,
    },
    {
      slug: 'inventory-management',
      title: 'Inventory Management',
      tagline: 'Total clarity over on-hand, allocated, and incoming stock across every channel.',
      summary:
        'Manage single SKUs, shade/size/color matrices, bundles, and supplier purchase orders from one central hub that keeps your E-commerce store and physical branches accurate in real time.',
      iconName: 'Boxes',
      youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      screenshotsJson: JSON.stringify([
        {
          title: 'Centralized Variant Matrix & Live Sync',
          caption: 'Track On Hand, Allocated, and Incoming stock across POS, Webstore, and marketplaces from one clean hub.',
          imageUrl: '/images/home/feature-inventory.jpg',
        },
        {
          title: 'Fast Order Packing & Replenishment',
          caption: 'Automate supplier replenishment, prepare online deliveries quickly, and rebalance stock across branches.',
          imageUrl: '/images/blog/blog-ecommerce-growth.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Live visibility of available, reserved, and in-transit inventory',
        'Variant matrices, multi-item bundles, and seasonal collections',
        'Automated low-stock alerts, purchase orders, and inter-store transfers',
        'Barcode-assisted mobile stock takes with instant variance reports',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Stock accuracy', value: '99.4%' },
        { label: 'Count time saved', value: '70%' },
        { label: 'Connected channels', value: '6+' },
      ]),
      sortOrder: 3,
    },
    {
      slug: 'loyalty-rewards',
      title: 'Loyalty Rewards',
      tagline: 'Keep shoppers returning with effortless points and VIP perks.',
      summary:
        'Reward customers seamlessly both online and in-store using unified point balances, birthday vouchers, tier discounts, and digital gift cards.',
      iconName: 'Award',
      youtubeUrl: null,
      screenshotsJson: JSON.stringify([
        {
          title: 'In-Store & Online VIP Loyalty Cards',
          caption: 'Reward shoppers automatically with unified points, birthday perks, and branded gift cards.',
          imageUrl: '/images/home/feature-loyalty.jpg',
        },
        {
          title: 'Omnichannel Beauty & Lifestyle Rewards',
          caption: 'Turn first-time online buyers into repeat regulars across webstore and physical boutiques.',
          imageUrl: '/images/blog/blog-omnichannel-retail.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Unified customer points earned and redeemed across E-commerce and POS',
        'VIP customer groups with automatic percentage or item-level deals',
        'Digital and physical gift cards tracked centrally across locations',
        'Purchase history insights to personalize offers and boost retention',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Repeat purchase rate', value: '+34%' },
        { label: 'Avg. basket value', value: '+19%' },
        { label: 'Enrollment time', value: '10 sec' },
      ]),
      sortOrder: 4,
    },
    {
      slug: 'accounting',
      title: 'Accounting',
      tagline: 'Clean daily reconciliation pushed straight to your ledger.',
      summary:
        'Eliminate manual end-of-month data entry with automated daily sales journals, VAT breakdowns, supplier invoices, and payout matching.',
      iconName: 'Calculator',
      youtubeUrl: null,
      screenshotsJson: JSON.stringify([
        {
          title: 'Visual Revenue & VAT Dashboards',
          caption: 'Track daily sales journals, VAT splits, and store-by-store profitability from one clear dashboard.',
          imageUrl: '/images/home/feature-analytics.jpg',
        },
        {
          title: 'Founder-Ready Financial Clarity',
          caption: 'Review clean Xero and QuickBooks synced summaries with zero manual spreadsheet reconciliation.',
          imageUrl: '/images/blog/blog-pricing-value.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Automated daily posting of sales, refunds, taxes, and tender totals',
        'Direct sync with leading cloud accounting suites like Xero and QuickBooks',
        'Multi-rate VAT handling across UK, EU, and international orders',
        'Audit-ready trail from purchase order receipt to ledger entry',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Bookkeeping saved', value: '12 hrs/wk' },
        { label: 'Manual errors', value: '-95%' },
        { label: 'Sync frequency', value: 'Daily' },
      ]),
      sortOrder: 5,
    },
    {
      slug: 'customer-management',
      title: 'Customer management',
      tagline: 'A single 360-degree profile for every online and in-store shopper.',
      summary:
        'Unify order histories, delivery addresses, loyalty balances, and marketing preferences so your team delivers tailored service at every touchpoint.',
      iconName: 'Users',
      youtubeUrl: null,
      screenshotsJson: JSON.stringify([
        {
          title: '360-Degree Customer Profiles',
          caption: 'See full online and counter purchase history, VIP tiers, and preferences in under a second.',
          imageUrl: '/images/blog/blog-pricing-value.jpg',
        },
        {
          title: 'Personalised Boutique Service',
          caption: 'Deliver warm, tailored service online and at the till backed by unified CRM insights.',
          imageUrl: '/images/home/feature-loyalty.jpg',
        },
      ]),
      highlightsJson: JSON.stringify([
        'Instant customer lookup by name, phone, email, or loyalty card',
        'Full omnichannel order archive for effortless returns and support',
        'Smart customer segments for targeted seasonal campaigns',
        'GDPR-ready consent tracking and preference management',
      ]),
      metricsJson: JSON.stringify([
        { label: 'Unified profiles', value: '360°' },
        { label: 'Lookup speed', value: '< 1 sec' },
        { label: 'Retention uplift', value: '+26%' },
      ]),
      sortOrder: 6,
    },
  ];

  const createdSolutions = [];
  for (const s of solutionsData) {
    createdSolutions.push(await prisma.solution.create({ data: s }));
  }

  // 2. Industries (10 custom-ordered industries: Beauty Shop, Food & Catering added; Equestrian, Cycling & Mobility removed)
  const industriesData = [
    {
      slug: 'beauty-shop',
      title: 'Beauty Shop',
      tagline: 'Manage shades, skincare lines, batch dates, and VIP beauty clubs effortlessly.',
      summary:
        'Purpose-built for modern cosmetics boutiques, skincare brands, and beauty retailers selling online and in-store with shade/size matrices, loyalty tiers, and curated gift bundles.',
      iconName: 'Sparkles',
      coverImageUrl: '/images/industries/beauty-shop.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Tracking dozens of lipstick shades, serum sizes, and seasonal collections without stockouts',
        'Managing batch expiry dates and fast-moving promotional gift sets',
        'Syncing online beauty drops and social commerce orders with boutique stock',
      ]),
      capabilitiesJson: JSON.stringify([
        'Shade, scent, and volume variant matrices synced live across webstore and POS',
        'VIP beauty rewards, birthday vouchers, and sample-with-purchase promos',
        'High-converting mobile storefront with quick shade swatches and Click & Collect',
      ]),
      sortOrder: 1,
    },
    {
      slug: 'food',
      title: 'Food',
      tagline: 'Keep fresh food stock, online orders, and counter sales moving at peak speed.',
      summary:
        'Designed for specialty food stores, artisan grocers, bakeries, and gourmet food retailers needing rapid checkout, batch freshness control, and seamless local delivery or pickup.',
      iconName: 'Utensils',
      coverImageUrl: '/images/industries/food.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Managing perishable stock turnover, multi-buy offers, and daily specials',
        'Handling high-volume rush-hour queues without slow billing screens',
        'Coordinating online local delivery slots and in-store Click & Collect orders',
      ]),
      capabilitiesJson: JSON.stringify([
        'Rapid barcode & quick-tile checkout with mix-and-match meal or pantry deals',
        'Real-time inventory alerts for low-stock and fast-moving grocery staples',
        'Integrated online food ordering storefront with scheduled pickup and local delivery',
      ]),
      sortOrder: 2,
    },
    {
      slug: 'catering',
      title: 'Catering',
      tagline: 'Streamline bulk event orders, pre-order deposits, and menu package fulfillment.',
      summary:
        'Empower catering companies and event food providers with online menu ordering, package bundles, deposit invoicing, and real-time supply inventory across every event.',
      iconName: 'ChefHat',
      coverImageUrl: '/images/industries/catering.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Coordinating custom event platters, guest counts, and partial deposit payments',
        'Tracking packaging, platters, and bulk ingredient stock across multiple bookings',
        'Manual quote follow-ups and disconnected spreadsheet order schedules',
      ]),
      capabilitiesJson: JSON.stringify([
        'Online catering storefront with tiered platter bundles and custom order notes',
        'Fast invoicing, deposit tracking, and unified B2B corporate customer accounts',
        'Centralized order dashboard linking kitchen prep schedules to live stock',
      ]),
      sortOrder: 3,
    },
    {
      slug: 'clothing-and-footwear',
      title: 'Clothing and footwear',
      tagline: 'Effortless size, color, and seasonal collection control across every channel.',
      summary:
        'Simplify complex fashion matrices, inter-branch size transfers, seasonal markdowns, and seamless online exchanges from one platform.',
      iconName: 'Shirt',
      coverImageUrl: '/images/industries/clothing-and-footwear.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Managing 2D size/color matrices without duplicate SKUs',
        'Balancing size runs between online fulfillment and flagship branches',
        'Handling frequent exchanges and store credit smoothly',
      ]),
      capabilitiesJson: JSON.stringify([
        'Matrix product grid for instant size/color stock checks',
        'One-click store-to-store transfers and Click & Collect',
        'Automated seasonal promo schedules and VIP previews',
      ]),
      sortOrder: 4,
    },
    {
      slug: 'homeware-and-cookshop',
      title: 'Homeware and cookshop',
      tagline: 'Showcase curated collections online and in-store with real-time sync.',
      summary:
        'Manage tableware, cookware sets, wedding registries, and multi-branch boutiques from one clean E-commerce and POS platform.',
      iconName: 'Home',
      coverImageUrl: '/images/industries/homeware-and-cookshop.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Selling individual pieces alongside boxed dining sets',
        'Keeping online stock accurate for low-quantity artisan goods',
        'Rewarding repeat home and kitchen shoppers',
      ]),
      capabilitiesJson: JSON.stringify([
        'Flexible kit and collection bundling with live component deduction',
        'Stunning responsive E-commerce templates built for visual home brands',
        'VIP loyalty groups and promotional voucher codes',
      ]),
      sortOrder: 5,
    },
    {
      slug: 'gifts-and-hobbies',
      title: 'Gifts and hobbies',
      tagline: 'Delight shoppers with curated bundles, gift cards, and effortless restocking.',
      summary:
        'Keep fast-changing seasonal giftware, craft supplies, and hobby ranges organized across charming boutiques and online stores.',
      iconName: 'Gift',
      coverImageUrl: '/images/industries/gifts-and-hobbies.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'High turnover of seasonal SKUs and bespoke items',
        'Need for fast barcode label printing for uncoded crafts',
        'Peak holiday checkout queues online and in-store',
      ]),
      capabilitiesJson: JSON.stringify([
        'Built-in custom barcode label generator',
        'Gift receipts, digital gift cards, and curated hamper bundles',
        'Rapid mobile POS queuing during holiday rushes',
      ]),
      sortOrder: 6,
    },
    {
      slug: 'sports-and-outdoors',
      title: 'Sports and outdoors',
      tagline: 'Gear up omnichannel sales across webstores, shops, and marketplaces.',
      summary:
        'Built for outdoor outfitters and sports specialists managing technical apparel, footwear matrices, and multi-channel listings.',
      iconName: 'Mountain',
      coverImageUrl: '/images/industries/sports-and-outdoors.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Complex technical apparel sizes and seasonal drops',
        'Listing high-ticket outdoor gear across web, Amazon, and eBay',
        'Keeping branch and online inventory synchronized during peak seasons',
      ]),
      capabilitiesJson: JSON.stringify([
        'Centralized product enrichment pushed to all sales channels',
        'Brand and category performance reporting dashboards',
        'Seamless omnichannel loyalty rewards and gift cards',
      ]),
      sortOrder: 7,
    },
    {
      slug: 'pet-and-aquatic',
      title: 'Pet and aquatic',
      tagline: 'Simplify repeat pet food orders, loyalty points, and dry goods stock.',
      summary:
        'Run independent pet superstores and aquatic centers with repeat-friendly loyalty schemes, multi-buy offers, and crisp inventory control.',
      iconName: 'PawPrint',
      coverImageUrl: '/images/industries/pet-and-aquatic.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Frequent multi-buy and mix-and-match food promotions',
        'Managing weight variants across dozens of pet food brands',
        'Driving repeat online and local visits against big-box giants',
      ]),
      capabilitiesJson: JSON.stringify([
        'Automated mix-and-match and frequent-buyer loyalty rewards',
        'Fast weight/flavor matrix management and stock takes',
        'Click & Collect ready in minutes for local pet owners',
      ]),
      sortOrder: 8,
    },
    {
      slug: 'hardware-and-diy',
      title: 'Hardware and DIY',
      tagline: 'Master deep inventories, trade accounts, and fast counter lookups.',
      summary:
        'Give DIY centers and ironmongers instant barcode search, trade pricing tiers, multi-pack conversions, and accurate warehouse stock.',
      iconName: 'Hammer',
      coverImageUrl: '/images/industries/hardware-and-diy.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Huge catalogues with both retail and trade pricing',
        'Selling items individually or by box/pack',
        'Tracking stock across yard, warehouse, and online store',
      ]),
      capabilitiesJson: JSON.stringify([
        'Multi-location bin and warehouse stock visibility',
        'Dedicated trade customer accounts and fast quotes',
        'Automated supplier purchase ordering on low thresholds',
      ]),
      sortOrder: 9,
    },
    {
      slug: 'angling',
      title: 'Angling',
      tagline: 'Manage thousands of tackle SKUs, bait stock, and seasonal bundles effortlessly.',
      summary:
        'Built for independent and multi-branch angling retailers managing high SKU counts, supplier catalogues, and passionate loyalty members.',
      iconName: 'Fish',
      coverImageUrl: '/images/industries/angling.jpg',
      youtubeUrl: null,
      painPointsJson: JSON.stringify([
        'Thousands of small tackle variants across brands',
        'Seasonal peak spikes requiring rapid restocking',
        'Syncing specialist gear across eBay, web, and counter',
      ]),
      capabilitiesJson: JSON.stringify([
        'Fast barcode matrix intake for rods, reels, and lures',
        'Automated supplier catalogue imports and re-order points',
        'Point-based angler club rewards and gift vouchers',
      ]),
      sortOrder: 10,
    },
  ];

  const createdIndustries = [];
  for (const ind of industriesData) {
    createdIndustries.push(await prisma.industry.create({ data: ind }));
  }

  // 3. Pricing Plans (Updated Hike London Pricing Plans with AI Automations: 4 Monthly + 2 One-Time Lifetime)
  const plansData = [
    {
      slug: 'pack-01-ecommerce',
      packCode: 'Pack 01',
      name: 'E-commerce + Inventory',
      subtitle: 'Complete E-commerce website with Free AI Chatbot',
      billingType: 'SUBSCRIPTION',
      originalPrice: 125,
      salePrice: 50,
      billingLabel: '/ month',
      badgeText: '60% OFF',
      currency: '£',
      isPopular: false,
      ctaLabel: 'Choose Pack 01',
      featuresJson: JSON.stringify([
        'Complete E-commerce Website',
        'Inventory Management',
        'Order & Sales Management',
        'Free AI Chatbot',
        'Mobile-friendly Website',
        'Admin Dashboard',
      ]),
      sortOrder: 1,
    },
    {
      slug: 'pack-02-pos',
      packCode: 'Pack 02',
      name: 'POS',
      subtitle: 'Smart Point of Sale System',
      billingType: 'SUBSCRIPTION',
      originalPrice: 125,
      salePrice: 50,
      billingLabel: '/ month',
      badgeText: '60% OFF',
      currency: '£',
      isPopular: false,
      ctaLabel: 'Choose Pack 02',
      featuresJson: JSON.stringify([
        'Smart POS System',
        'Billing & Invoicing',
        'Product Management',
        'Inventory Tracking',
        'Customer Management',
        'Sales Reports',
      ]),
      sortOrder: 2,
    },
    {
      slug: 'pack-03-business-pro',
      packCode: 'Pack 03',
      name: 'Business Pro',
      subtitle: 'POS + E-commerce + Inventory with Free AI Chatbot',
      billingType: 'SUBSCRIPTION',
      originalPrice: 262.5,
      salePrice: 105,
      billingLabel: '/ month',
      badgeText: '60% OFF',
      currency: '£',
      isPopular: false,
      ctaLabel: 'Choose Pack 03',
      featuresJson: JSON.stringify([
        'POS + E-commerce + Inventory',
        'Real-time Inventory Synchronization',
        'Online & Offline Sales Management',
        'Unified Order Management',
        'Customer Database',
        'Free AI Chatbot',
      ]),
      sortOrder: 3,
    },
    {
      slug: 'pack-04-elite',
      packCode: 'Pack 04',
      name: 'Elite',
      subtitle: 'Flagship All-in-One · ALL AI Automations Free',
      billingType: 'SUBSCRIPTION',
      originalPrice: 375,
      salePrice: 150,
      billingLabel: '/ month',
      badgeText: 'ALL AI FREE',
      currency: '£',
      isPopular: true,
      ctaLabel: 'Choose Elite Flagship',
      featuresJson: JSON.stringify([
        'POS + E-commerce + Inventory',
        '15+ Demo Website Designs',
        'Premium Website Customization',
        'Advanced Business Analytics',
        'Priority Support',
        'Free AI Chatbot',
        'Free Facebook Messenger AI Automation',
        'Free Facebook Comment Reply Automation',
        'Free WhatsApp Automation',
      ]),
      sortOrder: 4,
    },
    {
      slug: 'lifetime-pack-01',
      packCode: 'Lifetime Pack 01',
      name: 'E-commerce + Inventory',
      subtitle: 'Pay once. No monthly subscription fees.',
      billingType: 'LIFETIME',
      originalPrice: 925,
      salePrice: 370,
      billingLabel: 'one-time',
      badgeText: '60% OFF',
      currency: '£',
      isPopular: false,
      ctaLabel: 'Claim Lifetime Pack 01',
      featuresJson: JSON.stringify([
        'Complete E-commerce Website',
        'Inventory Management',
        'Free AI Chatbot',
        '2 Months Free Maintenance',
      ]),
      sortOrder: 5,
    },
    {
      slug: 'lifetime-pack-02',
      packCode: 'Lifetime Pack 02',
      name: 'Complete Business',
      subtitle: 'POS + E-commerce + Inventory with zero monthly fees.',
      billingType: 'LIFETIME',
      originalPrice: 1300,
      salePrice: 520,
      billingLabel: 'one-time',
      badgeText: '60% OFF',
      currency: '£',
      isPopular: true,
      ctaLabel: 'Claim Lifetime Pack 02',
      featuresJson: JSON.stringify([
        'POS System',
        'E-commerce Website',
        'Inventory Management',
        'Free AI Chatbot',
        '2 Months Free Maintenance',
      ]),
      sortOrder: 6,
    },
  ];

  for (const plan of plansData) {
    await prisma.pricingPlan.create({ data: plan });
  }

  // 4. Client Logos (7 real client logos provided by user)
  await prisma.clientLogo.createMany({
    data: [
      { name: 'Shopigo', logoUrl: '/images/clients/shopigo.png', sortOrder: 1 },
      { name: 'DAHAN', logoUrl: '/images/clients/dahan.jpg', sortOrder: 2 },
      { name: 'MeekaGo', logoUrl: '/images/clients/meekago.jpg', sortOrder: 3 },
      { name: 'Rangs Motors Limited', logoUrl: '/images/clients/rangs-motors.jpg', sortOrder: 4 },
      { name: 'Renaissance Holidays', logoUrl: '/images/clients/renaissance-holidays.jpg', sortOrder: 5 },
      { name: 'MRC', logoUrl: '/images/clients/mrc.jpg', sortOrder: 6 },
      { name: 'BNCC', logoUrl: '/images/clients/bncc.jpg', sortOrder: 7 },
    ],
  });

  // 5. Partners & Integrations (Editable anytime via /admin or updated once custom partner list arrives)
  await prisma.partner.createMany({
    data: [
      {
        name: 'Stripe Commerce',
        category: 'Payments',
        description: 'Seamless online card, Apple Pay, and Google Pay checkout for your Hike London webstore.',
        badgeText: 'Online Checkout',
        featured: true,
      },
      {
        name: 'Dojo Payments',
        category: 'Payments',
        description: 'Ultra-fast integrated card machines with automatic amount push from Hike London POS.',
        badgeText: 'Integrated Terminal',
        featured: true,
      },
      {
        name: 'Xero Accounting',
        category: 'Accounting',
        description: 'Automated daily sales journals, VAT summaries, and supplier bills synced cleanly to Xero.',
        badgeText: 'Auto Ledger Sync',
        featured: true,
      },
      {
        name: 'QuickBooks Online',
        category: 'Accounting',
        description: 'Keep retail revenue, refunds, and inventory valuations reconciled automatically.',
        badgeText: 'Auto Ledger Sync',
        featured: false,
      },
      {
        name: 'Amazon Marketplace',
        category: 'Marketplaces',
        description: 'Sync stock quantities and pull Amazon orders directly into your central fulfillment queue.',
        badgeText: 'Live Stock Sync',
        featured: true,
      },
      {
        name: 'eBay Store Sync',
        category: 'Marketplaces',
        description: 'Publish variant listings and prevent overselling with instant cross-channel stock updates.',
        badgeText: 'Live Stock Sync',
        featured: true,
      },
      {
        name: 'Royal Mail Click & Drop',
        category: 'Shipping',
        description: 'Generate shipping labels and tracking emails directly from packed E-commerce orders.',
        badgeText: 'Fulfillment',
        featured: false,
      },
      {
        name: 'Klaviyo Marketing',
        category: 'Marketing',
        description: 'Sync unified online and in-store customer segments for automated lifecycle campaigns.',
        badgeText: 'CRM & Email',
        featured: false,
      },
    ],
  });

  // 6. Recent Blog Posts (Managed & uploadable from /admin)
  const blogPosts = [
    {
      slug: 'launch-a-high-converting-ecommerce-store-with-live-inventory',
      title: 'How to launch a high-converting E-commerce store synced with live inventory',
      excerpt:
        'A practical playbook for retail, beauty, and food brands looking to grow online orders without overselling or juggling disconnected plugins.',
      content: `Launching an online storefront should not require stitching five different subscriptions together. With Hike London, your E-commerce catalog, stock levels, promotions, and customer loyalty profiles share a single real-time database.

### 1. Mobile-First Storefronts That Convert
Over 70% of modern retail shoppers browse and buy from their phones. Fast-loading pages, clear shade or size selectors, and one-page checkout dramatically lift conversion rates.

### 2. Zero Overselling With Real-Time Stock Sync
Every online checkout immediately updates your central inventory and in-store POS counts, eliminating cancelled orders and manual spreadsheet reconciliation.

### 3. Flexible Monthly or One-Time Lifetime Ownership
Whether you prefer predictable monthly subscriptions starting at £50/month or a one-time Lifetime package with no ongoing subscription fees, Hike London scales cleanly as your brand expands.`,
      coverVariant: 'mobile-storefront',
      coverImageUrl: '/images/blog/blog-ecommerce-growth.jpg',
      authorName: 'Amelia Reed',
      authorRole: 'E-commerce Strategy Lead',
      readTimeMin: 6,
      tags: ['E-commerce', 'Inventory', 'Retail Software'],
    },
    {
      slug: 'monthly-subscription-vs-lifetime-ecommerce-pos-package',
      title: 'Monthly Subscription vs Lifetime Package: Which commerce plan saves you more?',
      excerpt:
        'Compare predictable monthly retail software plans against one-time Lifetime ownership and calculate your 12-month savings under our 60% OFF launch offer.',
      content: `Growing businesses often ask whether a monthly cloud subscription or a one-time lifetime license delivers better long-term ROI.

### When Monthly Subscriptions Shine
Monthly packages like Pack 01 E-commerce (£50/mo) and Pack 03 Business Pro (£105/mo) keep upfront costs low while including continuous updates and flexible upgrades.

### When a Lifetime Package Pays for Itself
With Lifetime Pack 01 (£370 one-time) and Lifetime Pack 02 (£520 one-time), established businesses own their full E-commerce, Inventory, and POS suite outright with 2 months of complimentary maintenance and zero recurring subscription bills.

### Verdict
Compare your 12-month software budget: many single-store and online-first brands recoup a Lifetime license in under 8 months.`,
      coverVariant: 'vs-ecommerce',
      coverImageUrl: '/images/blog/blog-pricing-value.jpg',
      authorName: 'Marcus Vance',
      authorRole: 'Solutions Architect',
      readTimeMin: 5,
      tags: ['Pricing', 'E-commerce', 'Point of Sale'],
    },
    {
      slug: 'omnichannel-inventory-playbook-for-beauty-food-and-catering-brands',
      title: 'Omnichannel inventory playbook for Beauty, Food & Catering businesses',
      excerpt:
        'Discover how specialist retailers eliminate stock discrepancies, speed up Click & Collect fulfillment, and grow repeat orders with loyalty rewards.',
      content: `From shade matrices in beauty boutiques to bulk catering platters and fast-moving gourmet food aisles, accurate inventory control makes or breaks customer trust.

### Built-In Variant & Bundle Control
Group shades, weights, and curated event bundles cleanly in one dashboard while tracking On Hand, Allocated, and Incoming stock in real time.

### Unified Customer Loyalty
Reward online and counter shoppers with automatic points, VIP discounts, and promo codes to turn first-time visitors into loyal regulars.`,
      coverVariant: 'pos-counter',
      coverImageUrl: '/images/blog/blog-omnichannel-retail.jpg',
      authorName: 'Priya Patel',
      authorRole: 'Customer Success Director',
      readTimeMin: 5,
      tags: ['Beauty Shop', 'Food & Catering', 'Inventory'],
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverVariant: post.coverVariant,
        coverImageUrl: post.coverImageUrl,
        authorName: post.authorName,
        authorRole: post.authorRole,
        readTimeMin: post.readTimeMin,
        tags: {
          create: post.tags.map((label) => ({ label })),
        },
      },
    });
  }

  // 7. Demo Stores & Live Inventory Products (powers BOTH /demo-ecommerce AND /demo-pos in real time!)
  const flagship = await prisma.store.create({
    data: {
      code: 'STORE-LON-01',
      name: 'London Flagship Store',
      city: 'London',
      registersCount: 3,
    },
  });

  await prisma.store.create({
    data: {
      code: 'STORE-MAN-02',
      name: 'Northern Fulfillment Hub',
      city: 'Manchester',
      registersCount: 2,
    },
  });

  await prisma.product.createMany({
    data: [
      {
        sku: '#HL-1042-B',
        name: 'Botanical Glow Vitamin C Serum 50ml',
        category: 'Beauty',
        price: 42.0,
        stockOnHand: 28,
        stockAllocated: 6,
        loyaltyPoints: 45,
        status: 'Best Seller',
        channelsJson: JSON.stringify(['Webstore', 'POS', 'Amazon']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-2091-F',
        name: 'Artisan Extra Virgin Olive Oil Trio',
        category: 'Food & Gourmet',
        price: 36.5,
        stockOnHand: 22,
        stockAllocated: 5,
        loyaltyPoints: 40,
        status: 'In Stock',
        channelsJson: JSON.stringify(['Webstore', 'POS']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-3105-C',
        name: 'Executive Grazing Platter Box (12 Guests)',
        category: 'Catering',
        price: 95.0,
        stockOnHand: 15,
        stockAllocated: 4,
        loyaltyPoints: 95,
        status: 'Pre-Order Ready',
        channelsJson: JSON.stringify(['Webstore', 'POS']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-4729-1',
        name: 'Nordic Tech Zip Jacket',
        category: 'Apparel',
        price: 89.0,
        stockOnHand: 24,
        stockAllocated: 8,
        loyaltyPoints: 90,
        status: '8 fulfilled',
        channelsJson: JSON.stringify(['Webstore', 'POS', 'Amazon', 'eBay']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-8841-2',
        name: 'Urban Heritage Leather Trainers',
        category: 'Footwear',
        price: 69.99,
        stockOnHand: 16,
        stockAllocated: 4,
        loyaltyPoints: 70,
        status: 'Loyalty reward - 50% off',
        channelsJson: JSON.stringify(['Webstore', 'POS', 'Google']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-91204-C',
        name: 'Handcrafted Ceramic Pour-Over Carafe',
        category: 'Homeware',
        price: 38.0,
        stockOnHand: 18,
        stockAllocated: 2,
        loyaltyPoints: 40,
        status: 'In Stock',
        channelsJson: JSON.stringify(['Webstore', 'POS']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-59348-G',
        name: 'Velvet Rose & Oud Luxury Candle Set',
        category: 'Gifts',
        price: 32.0,
        stockOnHand: 34,
        stockAllocated: 7,
        loyaltyPoints: 35,
        status: 'Gift Ready',
        channelsJson: JSON.stringify(['Webstore', 'POS', 'eBay']),
        storeId: flagship.id,
      },
      {
        sku: '#HL-30112-O',
        name: 'Carbon Trekking Poles (Pair)',
        category: 'Outdoors',
        price: 74.0,
        stockOnHand: 14,
        stockAllocated: 3,
        loyaltyPoints: 75,
        status: 'In Stock',
        channelsJson: JSON.stringify(['Webstore', 'POS', 'Amazon']),
        storeId: flagship.id,
      },
    ],
  });

  // Sample demo request so /admin Demo Bookings has an initial record
  await prisma.demoRequest.create({
    data: {
      fullName: 'Oliver Grant',
      workEmail: 'oliver@harborretail.example',
      companyName: 'Harbor Retail Group',
      phone: '+44 20 7946 0192',
      preferredDate: '2026-12-10',
      preferredTime: 'Morning (09:00 - 12:00)',
      storeCount: '1-2 stores',
      interest: 'Only E-commerce',
      notes: 'Interested in Pack 01 E-commerce and Lifetime Pack 01 options.',
      source: 'seed',
      status: 'SCHEDULED',
      solutionId: createdSolutions[0].id,
    },
  });

  // 8. Dynamic Site Content (100% editable from Admin Site Content Studio)
  for (const key of SITE_CONTENT_KEYS) {
    await prisma.siteContent.upsert({
      where: { key },
      update: {},
      create: {
        key,
        valueJson: JSON.stringify(DEFAULT_SITE_CONTENT[key]),
      },
    });
  }

  // 9. Realistic 14-day PageVisit baseline (only seeded if PageVisit table is empty)
  const existingVisits = await prisma.pageVisit.count();
  if (existingVisits === 0) {
    const samplePaths = [
      '/',
      '/',
      '/',
      '/pricing',
      '/pricing',
      '/demo-ecommerce',
      '/demo-ecommerce',
      '/demo-pos',
      '/solutions/ecommerce',
      '/solutions/point-of-sale',
      '/solutions/inventory-management',
      '/industries/beauty-shop',
      '/industries/food',
      '/industries/catering',
      '/roi-calculator',
      '/blog',
      '/partners',
      '/contact',
    ];
    const sampleDevices = ['desktop', 'desktop', 'desktop', 'mobile', 'mobile', 'tablet'] as const;
    const sampleRefs = [
      null,
      null,
      'google.co.uk',
      'google.com',
      'linkedin.com',
      'instagram.com',
      'youtube.com',
      'tactsoftltd.com',
    ];
    const visitRows: {
      path: string;
      visitorId: string;
      deviceType: string;
      referrer: string | null;
      createdAt: Date;
    }[] = [];

    const now = new Date();
    for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
      const baseCount = 14 + ((13 - dayOffset) * 2) + (dayOffset % 3) * 4;
      for (let i = 0; i < baseCount; i++) {
        const dt = new Date(now);
        dt.setUTCDate(now.getUTCDate() - dayOffset);
        dt.setUTCHours((8 + (i * 3) % 14), (i * 11) % 60, (i * 7) % 60, 0);
        const visitorBucket = `seed_v_${dayOffset}_${Math.floor(i / 2)}`;
        visitRows.push({
          path: samplePaths[(dayOffset * 5 + i) % samplePaths.length],
          visitorId: visitorBucket,
          deviceType: sampleDevices[(dayOffset + i) % sampleDevices.length],
          referrer: sampleRefs[(dayOffset * 3 + i) % sampleRefs.length],
          createdAt: dt,
        });
      }
    }
    await prisma.pageVisit.createMany({ data: visitRows });
  }

  console.log('Seed complete! Populated Hike London PostgreSQL tables.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
