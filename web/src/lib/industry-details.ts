export interface IndustryFeatureBlock {
  eyebrow: string;
  heading: string;
  body: string;
  bullets: string[];
  imageUrl: string;
  imageAlt: string;
  linkLabel: string;
  linkHref: string;
}

export interface IndustryRichDetail {
  heroTitle: string;
  introHeading: string;
  introSubtitle: string;
  benefitCards: { title: string; description: string }[];
  blocks: [
    IndustryFeatureBlock,
    IndustryFeatureBlock,
    IndustryFeatureBlock,
    IndustryFeatureBlock,
    IndustryFeatureBlock,
  ];
  testimonial: {
    brandLabel: string;
    quote: string;
    author: string;
    role: string;
  };
  ctaHeading: string;
  ctaSubtitle: string;
}

const IMG = {
  inventory: '/images/home/feature-inventory.jpg',
  analytics: '/images/home/feature-analytics.jpg',
  loyalty: '/images/home/feature-loyalty.jpg',
  ecommerce: '/images/home/feature-ecommerce.jpg',
  pos: '/images/home/feature-pos.jpg',
  heroDevices: '/images/home/hero-ecommerce.jpg?v=2',
  packing: '/images/blog/blog-ecommerce-growth.jpg',
  founders: '/images/blog/blog-pricing-value.jpg',
  lifestyle: '/images/blog/blog-omnichannel-retail.jpg',
};

export const INDUSTRY_RICH_DETAILS: Record<string, IndustryRichDetail> = {
  'beauty-shop': {
    heroTitle: 'Retail & E-commerce platform built for Beauty Shops',
    introHeading: 'Streamline your beauty boutique & skincare operations',
    introSubtitle:
      'Purpose-built tools for cosmetics boutiques, skincare brands, and beauty stores. Keep every shade, serum size, bundle, and loyalty perk perfectly synced in-store and online.',
    benefitCards: [
      {
        title: 'Eliminate shade stockouts & overstock',
        description:
          'Monitor real-time stock across lipstick shades, foundation tones, and serum volumes in every branch and on your webstore.',
      },
      {
        title: 'Launch gift sets & drops effortlessly',
        description:
          'Bundle seasonal skincare kits, sample-with-purchase deals, and flash drops with automatic component stock deduction.',
      },
      {
        title: 'Boost repeat beauty orders & margins',
        description:
          'Turn first-time shoppers into loyal VIP members with automated loyalty points, AI chat recommendations, and replenishment reminders.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Inventory Control',
        heading: 'Optimise shade & batch inventory across channels',
        body: 'Manage hundreds of cosmetics shades, fragrances, and skincare volumes without spreadsheet errors. Print neat shelf and product barcodes, track batch freshness, and sync stock live.',
        bullets: [
          'Organise shade, finish, and volume variants in one unified product matrix',
          'Generate supplier purchase orders straight from low-stock alerts',
          'Scan barcodes on mobile or tablet for rapid weekly stock takes',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Beauty shop manager reviewing colorful stock metrics and organized cosmetics shelves',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Business Insights',
        heading: 'Smarter merchandising & buying decisions',
        body: 'Spot top-performing skincare lines, compare store and online revenue side by side, and uncover your fastest-selling shades with clear visual reports.',
        bullets: [
          'Identify highest-margin beauty brands and seasonal hero products',
          'Plan boutique staffing around peak weekend and payday shopping hours',
          'Spot slow-moving shades early to run targeted promotions before expiry',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Beauty retail sales analytics charts on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Customer Loyalty',
        heading: 'Deliver a VIP beauty customer experience',
        body: 'Remember every shopper’s favourite shades, skin type notes, and past purchases so your team delivers tailored advice online and at the beauty counter.',
        bullets: [
          'Capture shopper profiles in seconds at checkout or online signup',
          'Reward loyal clients with points, birthday vouchers, and VIP tier discounts',
          'Offer unified digital and physical gift cards redeemable everywhere',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Beauty boutique assistant handing a branded shopping bag and loyalty card to a smiling customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'High-converting beauty E-commerce built to shine',
        body: 'Launch a mobile-first beauty storefront featuring shade swatches, fast one-page checkout, Click & Collect, and a Free AI Chatbot that answers product questions 24/7.',
        bullets: [
          'Full control over collections, lookbooks, product media, and launch banners',
          'Offer express delivery and Click & Collect backed by live boutique stock',
          'Built-in routine upsells and bundle builders to increase basket value',
          'Free AI Chatbot with optional Messenger, Facebook Comment, and WhatsApp AI',
        ],
        imageUrl: IMG.lifestyle,
        imageAlt: 'Colorful omnichannel beauty E-commerce storefront on laptop and smartphone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Cloud Point of Sale',
        heading: 'Effortless beauty counter & floor checkout',
        body: 'Ring up consultations, gift sets, and replenishment orders in seconds with an intuitive touch-ready POS that syncs immediately with your online shop.',
        bullets: [
          'Tap quick tiles or scan cosmetics barcodes to build baskets fast',
          'Handle exchanges, returns, promo codes, and loyalty redemption in one tap',
          'Accept contactless cards, split payments, and send instant digital receipts',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Smiling beauty shop staff and customer paying via contactless card at a modern touchscreen POS counter',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'LONDON BEAUTY & SKINCARE RETAIL',
      quote:
        'Hike London transformed how we manage over 900 skincare and cosmetics shades. Online orders and counter sales stay perfectly synced, and our VIP loyalty club doubled repeat visits.',
      author: 'Hannah Collins',
      role: 'Founder, Lumiere Beauty Boutique',
    },
    ctaHeading: 'Ready to elevate your beauty shop?',
    ctaSubtitle:
      'See how Hike London unifies shade inventory, bespoke E-commerce, Free AI Chatbot support, and fast counter POS in one platform.',
  },

  food: {
    heroTitle: 'Retail & E-commerce platform built for Food Stores',
    introHeading: 'Streamline your specialty food & grocery operations',
    introSubtitle:
      'Built for artisan food shops, gourmet grocers, farm shops, and bakeries. Serve busy queues faster, protect perishable margins, and take online local orders without stock errors.',
    benefitCards: [
      {
        title: 'Protect margins on fresh & dry goods',
        description:
          'Track fast-moving staples, weight variants, and daily specials across shelves and online delivery slots in real time.',
      },
      {
        title: 'Serve rush-hour queues in seconds',
        description:
          'Speed through lunchtime and weekend rushes with quick-tap category tiles, barcode scanning, and instant mix-and-match meal deals.',
      },
      {
        title: 'Grow local online & Click & Collect orders',
        description:
          'Accept web orders for same-day pickup or neighbourhood delivery with automatic stock deduction from your shop floor.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Inventory Control',
        heading: 'Optimise perishable & pantry stock across channels',
        body: 'Keep bakery items, chilled delicacies, and packaged groceries tightly controlled. Reorder top staples automatically and print shelf or weight barcodes in minutes.',
        bullets: [
          'Manage single items, multi-packs, and artisan hampers in one clear catalogue',
          'Raise supplier purchase orders directly from automated low-stock thresholds',
          'Perform fast aisle stock checks and waste adjustments from any tablet',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Food store manager tracking live stock accuracy on a tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Business Insights',
        heading: 'Smarter buying & peak-hour staffing decisions',
        body: 'Understand which pantry lines drive repeat baskets, identify busiest trading hours, and monitor daily margin performance from clear visual dashboards.',
        bullets: [
          'Highlight best-selling fresh lines and highest-margin gourmet collections',
          'Pinpoint peak lunchtime and weekend hours to schedule counter staff smartly',
          'Reduce over-ordering and shrinkage with accurate weekly demand history',
        ],
        imageUrl: IMG.founders,
        imageAlt: 'Food retail performance analytics dashboard on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Customer Loyalty',
        heading: 'Turn local shoppers into weekly regulars',
        body: 'Build neighbourhood loyalty with effortless point collection, VIP family accounts, digital gift vouchers, and targeted seasonal tasting offers.',
        bullets: [
          'Sign up regular local shoppers at checkout in under ten seconds',
          'Run automated loyalty points, buy-5-get-1 rewards, and seasonal discounts',
          'Keep online and in-store customer reward balances unified automatically',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Shop assistant handing a bag and loyalty card to a happy local shopper',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Fresh online food ordering synced to your shelves',
        body: 'Give customers a fast, appetising online food shop with clear dietary tags, scheduled Click & Collect, local delivery options, and a Free AI Chatbot.',
        bullets: [
          'Update daily specials, seasonal hampers, and pricing in seconds',
          'Offer convenient local delivery and rapid Click & Collect pickup slots',
          'Increase order totals with pairing suggestions and bundle hampers',
          'Free AI Chatbot with optional WhatsApp & Messenger order automation',
        ],
        imageUrl: IMG.ecommerce,
        imageAlt: 'Modern online food and retail storefront on laptop and mobile',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Cloud Point of Sale',
        heading: 'Lightning-fast counter & market checkout',
        body: 'Keep queues moving smoothly during peak rushes with a touch-first cloud POS supporting quick tiles, mix-and-match promos, and split payments.',
        bullets: [
          'Scan packaged barcodes or tap visual tiles for uncoded bakery and deli goods',
          'Apply multi-buy meal deals, loyalty vouchers, and staff discounts automatically',
          'Accept contactless, mobile wallets, cash, and split tenders effortlessly',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fast contactless checkout at a bright modern retail counter',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'ARTISAN FOOD & GROCERY RETAIL',
      quote:
        'Our Saturday queues dropped in half and Click & Collect orders now account for 28% of weekly sales. Hike London keeps our counter and online pantry stock accurate all day.',
      author: 'David Miller',
      role: 'Director, East London Fine Foods',
    },
    ctaHeading: 'Ready to modernise your food business?',
    ctaSubtitle:
      'Discover how Hike London speeds up counter checkout, simplifies stock replenishment, and grows online local orders.',
  },

  catering: {
    heroTitle: 'Commerce & Order platform built for Catering Businesses',
    introHeading: 'Streamline your event catering & bulk order operations',
    introSubtitle:
      'Engineered for corporate caterers, grazing box studios, and event food specialists. Manage online menu packages, deposits, invoicing, and kitchen supply stock from one hub.',
    benefitCards: [
      {
        title: 'Take online platter & menu bookings 24/7',
        description:
          'Showcase tiered corporate packages, guest-count bundles, and dietary options on a branded storefront built for fast ordering.',
      },
      {
        title: 'Control deposits, quotes & B2B invoicing',
        description:
          'Collect event booking deposits, track outstanding balances, and maintain repeat corporate accounts without messy spreadsheets.',
      },
      {
        title: 'Sync kitchen supplies & packaging stock',
        description:
          'Keep grazing boxes, platters, beverages, and bulk ingredients accounted for across simultaneous event bookings.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Supply & Menu Control',
        heading: 'Optimise event packages & supply inventory',
        body: 'Link menu bundles directly to packaging, platter counts, and stock items so your kitchen never runs short ahead of a major corporate or wedding event.',
        bullets: [
          'Build tiered catering bundles by guest count, platter type, and dietary options',
          'Track packaging, disposables, and dry supplies with low-stock supplier POs',
          'Monitor allocated vs available capacity across upcoming delivery dates',
        ],
        imageUrl: IMG.packing,
        imageAlt: 'Operations manager checking live inventory and supply counts on tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Business Insights',
        heading: 'Smarter forecasting & event profitability',
        body: 'Track your most profitable menus, compare corporate vs private event revenue, and forecast busy seasonal months with clear visual analytics.',
        bullets: [
          'Identify top-earning catering packages and add-on drink or dessert upgrades',
          'Plan kitchen prep and delivery driver schedules around peak booking days',
          'Review average order values and repeat corporate client spend at a glance',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Catering revenue and booking trend analytics on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Client Retention',
        heading: 'Build lasting corporate & repeat event relationships',
        body: 'Keep every office manager’s delivery instructions, dietary notes, and order history on file so rebooking monthly lunches takes one click.',
        bullets: [
          'Maintain rich B2B client profiles with billing contacts and delivery notes',
          'Offer VIP corporate pricing tiers, volume perks, and referral vouchers',
          'Automate thank-you follow-ups and seasonal menu invitations',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Warm client handover with branded bag and loyalty card',
        linkLabel: 'Explore Customer Management',
        linkHref: '/solutions/customer-management',
      },
      {
        eyebrow: 'Online Catering Store',
        heading: 'Bespoke online menu ordering with AI assistance',
        body: 'Turn website visitors into confirmed catering bookings with a clean online storefront, instant add-ons, and a Free AI Chatbot that answers menu and allergen questions anytime.',
        bullets: [
          'Publish seasonal menus, grazing boxes, and corporate packages effortlessly',
          'Collect event dates, guest counts, and custom delivery notes at checkout',
          'Upsell drinks, desserts, and tableware automatically to lift order value',
          'Free AI Chatbot plus optional WhatsApp & Messenger inquiry automation',
        ],
        imageUrl: IMG.heroDevices,
        imageAlt: 'Modern E-commerce storefront displaying curated packages across laptop and phone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'POS & Deposit Billing',
        heading: 'Fast deposits, invoices & pop-up counter sales',
        body: 'Take partial event deposits, settle remaining balances on delivery day, or run pop-up food counters with one unified cloud POS.',
        bullets: [
          'Take booking deposits and track remaining invoice balances cleanly',
          'Issue itemised VAT invoices and instant digital receipts for corporate buyers',
          'Process card, contactless, and split payments from counter or mobile tablet',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fast contactless card payment and invoicing on modern touchscreen POS',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'LONDON CORPORATE & EVENT CATERING',
      quote:
        'Replacing scattered quote emails with our Hike London catering storefront saved our planners 15 hours every week and lifted average corporate order size by 24%.',
      author: 'Priya Sharma',
      role: 'Operations Lead, Thames Table Catering',
    },
    ctaHeading: 'Ready to scale your catering business?',
    ctaSubtitle:
      'See how Hike London simplifies online menu bookings, deposit tracking, corporate accounts, and AI customer inquiries.',
  },

  'clothing-and-footwear': {
    heroTitle: 'Retail platform built for Clothing and Footwear stores',
    introHeading: 'Streamline your fashion & footwear retail operations',
    introSubtitle:
      'Expert tools built for the clothing and footwear retail lifecycle. Whether you are managing complex size and colour runs, seasonal markdowns, or omnichannel exchanges, Hike London helps you run smarter.',
    benefitCards: [
      {
        title: 'Eliminate size stockouts & overstock',
        description:
          'Gain real-time visibility into sizes, colours, fits, and SKU performance across every store branch and online sales channel.',
      },
      {
        title: 'Seamless exchanges, returns & laybys',
        description:
          'Swap sizes or colours in seconds, issue store credit or gift cards, and manage layby deposits without slowing down the till.',
      },
      {
        title: 'Improve profitability & reduce admin',
        description:
          'Automate barcode tag printing, inter-store size transfers, and seasonal promotions so every pound in your store works harder.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Matrix Inventory',
        heading: 'Optimise size & colour inventory across channels',
        body: 'Eliminate fashion inventory headaches. Manage multi-store and online size/colour matrices, print branded swing-tag and shoe-box barcode labels, and transfer stock effortlessly.',
        bullets: [
          'Efficient matrix management for sizes, colours, and seasonal collections',
          'Create supplier purchase orders straight from your low-stock report',
          'Scan barcodes on mobile or tablet to check stock levels and run fast stock takes',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Fashion retail manager reviewing live size and colour inventory on tablet next to shoe boxes and knitwear',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Retail Analytics',
        heading: 'Smarter buying & seasonal decisions',
        body: 'Compare multi-store and online channel performance to spot trends early. Track best-selling sizes, colours, brands, and staff performance in clear visual dashboards.',
        bullets: [
          'Plan ahead and make space for your highest-margin fashion and footwear lines',
          'Identify peak shopping hours and days to optimise store rota planning',
          'Discover your best-selling sizes and colourways so every buy hits the mark',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Fashion retail analytics charts and fabric swatches on bright studio desk',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Customer Loyalty',
        heading: 'Better fashion customer experience & retention',
        body: 'Get to know your shoppers better and keep them returning season after season. Track past sizes, brand preferences, and VIP spend across store and web.',
        bullets: [
          'Grow your database effortlessly by adding shoppers at checkout in seconds',
          'Reward loyal shoppers with personalised VIP discounts and loyalty points',
          'Deliver seamless omnichannel promotions, gift cards, and seasonal previews',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Boutique associate handing a shopping bag and VIP loyalty card to a smiling customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Quality fashion E-commerce bespoke to your brand',
        body: 'Launch a fast, stylish, SEO-ready online fashion and footwear store connected directly to your live stock, complete with size selectors, upsells, and a Free AI Chatbot.',
        bullets: [
          'Full control over seasonal lookbooks, products, colour swatches, and media',
          'Offer express shipping and Click & Collect with real-time order fulfilment',
          'Create outfit upsells to lift basket value and size guides to cut returns',
          'Free AI Chatbot with optional Messenger, Facebook Comment & WhatsApp AI',
        ],
        imageUrl: IMG.ecommerce,
        imageAlt: 'Colorful fashion and footwear online storefront across laptop and mobile with sneakers and gift boxes',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Fashion Cloud POS',
        heading: 'Effortless in-store clothing & footwear sales',
        body: 'Sell in-store and online under one roof. Hike London’s touch-first fashion POS is quick to learn, speeds up busy weekends, and syncs every sale immediately.',
        bullets: [
          'Tap, search, or scan custom swing-tag and shoe-box barcodes in one second',
          'Process size swaps, refunds, promotions, loyalty points, and gift cards smoothly',
          'Offer split payments or take partial deposits on reserved and layby orders',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fashion boutique associate and smiling shopper completing contactless checkout on tablet POS',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'INDEPENDENT FASHION & FOOTWEAR',
      quote:
        'Hike London revolutionised our boutiques and accelerated our online growth. Processing size exchanges and keeping every colourway synced between our stores and website is effortless.',
      author: 'Claire Bennett',
      role: 'Co-Founder, Mercer & Lane Footwear',
    },
    ctaHeading: 'Ready to elevate your clothing and footwear store?',
    ctaSubtitle:
      'See how Hike London modernises fashion retail from size-matrix forecasting to omnichannel fulfilment and AI customer support.',
  },

  'homeware-and-cookshop': {
    heroTitle: 'Retail & E-commerce platform built for Homeware & Cookshops',
    introHeading: 'Streamline your homeware, tableware & cookshop operations',
    introSubtitle:
      'Showcase curated living collections online and in-store with effortless bundle control, live artisan stock sync, and tactile boutique checkout experiences.',
    benefitCards: [
      {
        title: 'Sell individual pieces & boxed sets together',
        description:
          'Bundle tableware, cookware, and dining sets cleanly while deducting individual item stock automatically on every sale.',
      },
      {
        title: 'Zero overselling on small-batch artisan stock',
        description:
          'Keep limited-edition ceramics, textiles, and kitchenware synced in real time across your showroom and online storefront.',
      },
      {
        title: 'Inspire repeat home & wedding gift orders',
        description:
          'Delight design-conscious shoppers with gift cards, seasonal lookbooks, and VIP homeware member rewards.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Collection Inventory',
        heading: 'Optimise individual SKUs & curated sets across channels',
        body: 'Manage single glasses, 12-piece dinnerware boxes, and seasonal interiors ranges in one connected stock hub with easy barcode printing and supplier replenishment.',
        bullets: [
          'Create kit and set bundles with automatic component inventory deduction',
          'Reorder bestselling cookware and home fragrance lines directly from low-stock reports',
          'Check showroom and warehouse stock instantly on any tablet or handheld scanner',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Homeware store manager reviewing organized inventory boxes on tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Business Insights',
        heading: 'Smarter seasonal buying & margin control',
        body: 'Compare kitchenware, tableware, and home decor performance across branches and online to focus your buying budget on top-margin ranges.',
        bullets: [
          'Track sell-through across spring/summer and festive homeware collections',
          'Spot highest-margin supplier brands and bundle pairings immediately',
          'Monitor branch and online order values to guide promotional calendars',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Homeware sales and margin charts on studio desk',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Customer Loyalty',
        heading: 'Warm boutique service that drives repeat visits',
        body: 'Build loyal homeware communities with purchase history tracking, gift vouchers, interior designer trade tiers, and seasonal member previews.',
        bullets: [
          'Record customer style preferences and previous dining or cookware collections',
          'Issue branded digital and physical gift cards ideal for weddings and housewarmings',
          'Reward loyal shoppers with automated points and VIP seasonal invitations',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Homeware boutique owner handing a gift bag and loyalty card to a happy customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Visual homeware E-commerce crafted to convert',
        body: 'Present high-resolution lifestyle collections on a fast, responsive webstore complete with Click & Collect, curated room upsells, and a Free AI Chatbot.',
        bullets: [
          'Showcase editorial room collections, care guides, and multi-angle product galleries',
          'Offer fragile-safe shipping tiers and quick local Click & Collect pickup',
          'Boost basket totals with matching tableware and kitchen accessory cross-sells',
          'Free AI Chatbot plus optional Messenger, Facebook Comment & WhatsApp AI',
        ],
        imageUrl: IMG.ecommerce,
        imageAlt: 'Modern homeware and lifestyle online store on laptop and smartphone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Boutique Cloud POS',
        heading: 'Effortless showroom checkout & gift receipts',
        body: 'Deliver unhurried, refined service anywhere on the shop floor with a clean tablet POS supporting gift receipts, special orders, and contactless payments.',
        bullets: [
          'Print branded gift receipts and scan fragile item barcodes effortlessly',
          'Take deposits on special-order furniture or out-of-stock cookware sets',
          'Handle refunds, exchanges, and loyalty redemptions in one clean screen',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Warm boutique counter with contactless tablet POS checkout',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'INDEPENDENT HOMEWARE & COOKSHOP',
      quote:
        'Bundle syncing alone saved us hours every week. When a boxed dining set sells online, our showroom stock updates instantaneously and gift card sales have surged.',
      author: 'Eleanor Ward',
      role: 'Owner, Hearth & Table Cookshop',
    },
    ctaHeading: 'Ready to elevate your homeware and cookshop store?',
    ctaSubtitle:
      'Discover how Hike London connects curated E-commerce collections, kit inventory, and boutique POS in one effortless suite.',
  },

  'gifts-and-hobbies': {
    heroTitle: 'Retail & E-commerce platform built for Gifts & Hobbies stores',
    introHeading: 'Streamline your gift shop, craft & hobby retail operations',
    introSubtitle:
      'Stay organised across fast-changing seasonal giftware, bespoke crafts, and hobby lines while cruising through peak holiday rushes online and in-store.',
    benefitCards: [
      {
        title: 'Master fast-changing seasonal SKUs',
        description:
          'Add new seasonal gifts, greetings cards, and craft supplies quickly with bulk CSV imports and instant custom barcode labels.',
      },
      {
        title: 'Breeze through festive & weekend rushes',
        description:
          'Add mobile tablet tills in minutes so holiday shoppers check out smoothly with gift receipts and digital gift cards.',
      },
      {
        title: 'Boost basket value with curated hampers',
        description:
          'Build themed gift boxes, craft starter kits, and seasonal promotions that sell seamlessly online and at the counter.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Smart Cataloguing',
        heading: 'Optimise thousands of gift & hobby SKUs effortlessly',
        body: 'Keep uncoded handmade gifts, seasonal ranges, and intricate hobby parts perfectly organised with built-in barcode printing and live omnichannel stock sync.',
        bullets: [
          'Generate and print custom barcode stickers for handmade and uncoded items',
          'Bulk import seasonal supplier catalogues via CSV in just minutes',
          'Track bundle hampers and individual craft items from one live inventory pool',
        ],
        imageUrl: IMG.packing,
        imageAlt: 'Gift shop manager reviewing neatly boxed stock and tablet inventory graphs',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Seasonal Insights',
        heading: 'Smarter holiday buying & trend spotting',
        body: 'See exactly which gift themes, hobbies, and seasonal collections sell out fastest so you invest in winners before peak trading arrives.',
        bullets: [
          'Compare seasonal peaks across Christmas, Mother’s Day, and summer gifting',
          'Identify top-margin hobby brands and impulse counter bestsellers',
          'Clear slow-moving seasonal lines early with targeted bundle markdowns',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Gift and hobby retail sales performance charts on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Shopper Delight',
        heading: 'Memorable gifting experiences & hobby clubs',
        body: 'Turn occasional gift buyers and passionate hobbyists into loyal regulars with easy point rewards, club discounts, and digital gift cards.',
        bullets: [
          'Reward hobby club members automatically with points and VIP perks',
          'Sell branded digital and physical gift cards usable online and in-store',
          'Track favourite craft categories to send relevant new-arrival alerts',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Friendly shop assistant handing a colorful gift bag and reward card to a delighted customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Charming online gift shop that converts 24/7',
        body: 'Launch a vibrant, mobile-friendly gift and hobby storefront with gift notes, Click & Collect, curated bundles, and a Free AI Chatbot to help shoppers pick gifts.',
        bullets: [
          'Organise collections by occasion, recipient, hobby, and price bracket',
          'Allow gift wrap options, personal messages, and rapid Click & Collect',
          'Cross-sell matching cards, ribbons, and starter kits automatically',
          'Free AI Chatbot with optional Messenger, Facebook Comment & WhatsApp AI',
        ],
        imageUrl: IMG.ecommerce,
        imageAlt: 'Vibrant gift boxes, shopping bags, and modern online storefront on laptop and phone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Fast Cloud POS',
        heading: 'Effortless holiday & weekend counter checkout',
        body: 'Onboard temporary holiday staff in 15 minutes with a clean touch POS built for fast barcode scanning, gift receipts, and effortless exchanges.',
        bullets: [
          'Tap quick tiles for greeting cards and wrap or scan custom gift barcodes',
          'Issue gift receipts, apply seasonal promo codes, and redeem vouchers fast',
          'Spin up extra mobile tablet tills during peak festive queues',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Smiling gift shop cashier and customer tapping contactless card on tablet POS',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'INDEPENDENT GIFTS & HOBBY RETAIL',
      quote:
        'Custom barcode printing and 15-minute staff onboarding transformed our December rush. We sold 40% more online hampers with zero stock oversells.',
      author: 'Sophie Turner',
      role: 'Founder, Willow & Craft Gifts',
    },
    ctaHeading: 'Ready to elevate your gifts and hobbies store?',
    ctaSubtitle:
      'See how Hike London simplifies high-turnover gift inventory, custom barcode labels, festive POS queues, and online gifting.',
  },

  'sports-and-outdoors': {
    heroTitle: 'Retail & E-commerce platform built for Sports & Outdoors',
    introHeading: 'Streamline your sports gear & outdoor outfitter operations',
    introSubtitle:
      'Built for specialist sports retailers and outdoor outfitters managing technical apparel matrices, high-ticket equipment, and multi-channel marketplace sales.',
    benefitCards: [
      {
        title: 'Control technical apparel & gear matrices',
        description:
          'Track sizes, fits, colours, and technical specifications across jackets, footwear, and outdoor equipment in real time.',
      },
      {
        title: 'Sell across webstore, shops & marketplaces',
        description:
          'Sync live stock between physical branches, your bespoke E-commerce site, Amazon, and eBay without risking oversells.',
      },
      {
        title: 'Drive club loyalty & repeat seasonal kit buys',
        description:
          'Reward local sports clubs, runners, and outdoor enthusiasts with VIP group discounts, points, and team vouchers.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Omnichannel Stock',
        heading: 'Optimise technical apparel & equipment across channels',
        body: 'Keep high-value outdoor gear, footwear runs, and seasonal sports drops perfectly balanced across branches, warehouses, your webstore, and marketplaces.',
        bullets: [
          'Manage 2D size/colour apparel matrices alongside serialized outdoor gear',
          'Push accurate stock counts automatically to webstore, POS, Amazon, and eBay',
          'Generate supplier purchase orders and branch stock transfers in clicks',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Outdoor retail manager checking live multi-channel inventory on tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Performance Insights',
        heading: 'Smarter seasonal & brand buying decisions',
        body: 'Track sell-through across winter ski, summer trail, and team sports seasons so you back top-performing brands and protect gross margin.',
        bullets: [
          'Compare category and brand profitability across store and online channels',
          'Spot peak weekend demand to align specialist floor advisors',
          'Monitor best-selling sizes and footwear widths to optimise seasonal pre-orders',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Sports and outdoor retail analytics dashboard on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Club & Athlete Loyalty',
        heading: 'Build loyal local sports & outdoor communities',
        body: 'Keep club athletes, hikers, and regular runners coming back with team discounts, loyalty point wallets, and personalised gear recommendations.',
        bullets: [
          'Create VIP customer groups for local running, cycling, or hiking clubs',
          'Award omnichannel loyalty points redeemable online or at any branch',
          'Track past gear purchases to offer timely seasonal upgrades',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Store advisor handing shopping bag and VIP club card to happy customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'High-performance sports E-commerce built for speed',
        body: 'Launch a sharp, filter-rich online outdoor store with technical specs, size guides, Click & Collect, and a Free AI Chatbot that helps shoppers pick the right kit.',
        bullets: [
          'Rich brand filters, size/colour selectors, and detailed product specifications',
          'Fast Click & Collect and tracked courier dispatch backed by live stock',
          'Automated accessory cross-sells to increase every equipment basket',
          'Free AI Chatbot with optional Messenger, Facebook Comment & WhatsApp AI',
        ],
        imageUrl: IMG.lifestyle,
        imageAlt: 'Sports and lifestyle online storefront featuring colorful sneakers on laptop and phone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Floor & Counter POS',
        heading: 'Effortless specialist counter & floor checkout',
        body: 'Serve customers directly from the footwear wall or gear rack using mobile cloud POS, handling exchanges, deposits, and club perks effortlessly.',
        bullets: [
          'Check live size availability across every store branch right on the shop floor',
          'Take deposits or split payments on high-ticket outdoor equipment orders',
          'Process size swaps, warranties, and VIP club discounts in seconds',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fast contactless tablet POS checkout inside a bright retail shop',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'SPORTS & OUTDOOR OUTFITTERS',
      quote:
        'Syncing our footwear wall, webstore, and eBay listings in real time eliminated cancelled orders completely. Our club loyalty discounts are a huge hit with local runners.',
      author: 'Tom Edwards',
      role: 'Managing Director, PeakTrail Outfitters',
    },
    ctaHeading: 'Ready to power up your sports and outdoors store?',
    ctaSubtitle:
      'Discover how Hike London unifies technical size matrices, multi-channel stock sync, club loyalty, and fast cloud POS.',
  },

  'pet-and-aquatic': {
    heroTitle: 'Retail & E-commerce platform built for Pet & Aquatic stores',
    introHeading: 'Streamline your pet superstore & aquatic centre operations',
    introSubtitle:
      'Designed for independent pet shops and aquatic specialists. Automate mix-and-match food promos, manage weight and flavour variants, and keep local pet owners returning.',
    benefitCards: [
      {
        title: 'Effortless weight & flavour variant control',
        description:
          'Manage 2kg, 6kg, and 15kg pet food bags alongside flavours, treats, and aquatic supplies from one crisp inventory hub.',
      },
      {
        title: 'Automate frequent-buyer & multi-buy deals',
        description:
          'Run mix-and-match wet food offers, loyalty point cards, and repeat buyer rewards that beat big-box chains.',
      },
      {
        title: 'Fast local Click & Collect for heavy bags',
        description:
          'Let local pet owners order food and aquarium essentials online and collect from your store counter in minutes.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Stock & Variants',
        heading: 'Optimise pet food, treats & aquatic stock across channels',
        body: 'Keep hundreds of food weights, flavours, accessories, and aquarium supplies accurate across aisles and your online shop with quick barcode stock takes.',
        bullets: [
          'Manage bag weights, flavours, and life-stage variants in one clean grid',
          'Trigger automatic supplier reorders before fast-moving food lines run low',
          'Perform quick mobile barcode stock counts across dry goods and aquatics',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Store manager tracking organized stock levels on sleek tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Store Analytics',
        heading: 'Smarter replenishment & margin insights',
        body: 'Monitor repeat food brand velocity, compare dry goods and aquatic margin contributions, and optimise shelf space with clear visual reporting.',
        bullets: [
          'Identify top-performing nutrition brands and repeat-purchase staples',
          'Track promotional impact on mix-and-match treat and food bundles',
          'Plan weekend staffing around busy family and aquatic centre visiting hours',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Retail performance charts and sales metrics on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Pet Owner Loyalty',
        heading: 'Reward repeat pet owners & build local trust',
        body: 'Remember customers’ pets, preferred food brands, and aquarium setups while automatically rewarding every bag purchased with points and VIP discounts.',
        bullets: [
          'Enrol pet owners at the till in seconds and track full purchase history',
          'Automate frequent-buyer rewards, birthday treats, and loyalty points',
          'Unify online and in-store rewards so shoppers stay loyal to your shop',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Friendly assistant handing shopping bag and loyalty card to a happy shopper',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Convenient local pet & aquatic E-commerce',
        body: 'Give busy pet owners an easy mobile storefront for regular food reorders, aquarium gear, Click & Collect, and 24/7 guidance from your Free AI Chatbot.',
        bullets: [
          'Organise ranges cleanly by pet type, brand, diet, and bag weight',
          'Offer rapid local Click & Collect and doorstep delivery slots',
          'Suggest complementary treats, toys, and water care essentials at checkout',
          'Free AI Chatbot plus optional WhatsApp & Messenger reorder automation',
        ],
        imageUrl: IMG.ecommerce,
        imageAlt: 'Colorful omnichannel online storefront on laptop and smartphone',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Counter Cloud POS',
        heading: 'Fast till checkout for heavy bags & multi-buys',
        body: 'Process multi-buy pouches, bulk food bags, and aquatic supplies swiftly with touch quick tiles, barcode scanning, and automatic promo pricing.',
        bullets: [
          'Scan barcodes or tap quick keys for loose treats, live plants, and accessories',
          'Apply mix-and-match meal deals and loyalty vouchers automatically at checkout',
          'Accept contactless, cash, and split payments with instant digital receipts',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Modern boutique counter with fast contactless cloud POS terminal',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'INDEPENDENT PET & AQUATIC RETAIL',
      quote:
        'Our repeat food customers love collecting loyalty points both online and at the till. Mix-and-match promos run automatically and weekly stock ordering takes half the time.',
      author: 'Rachel Hughes',
      role: 'Co-Owner, Paws & Reef Pet Centre',
    },
    ctaHeading: 'Ready to grow your pet and aquatic store?',
    ctaSubtitle:
      'See how Hike London simplifies weight variants, automated multi-buy promos, loyalty rewards, and local Click & Collect.',
  },

  'hardware-and-diy': {
    heroTitle: 'Retail & E-commerce platform built for Hardware & DIY',
    introHeading: 'Streamline your hardware, ironmongery & DIY operations',
    introSubtitle:
      'Engineered for deep catalogues, trade accounts, and fast counter lookups. Manage single units alongside trade packs, track yard and warehouse stock, and sell online cleanly.',
    benefitCards: [
      {
        title: 'Master deep catalogues & trade packs',
        description:
          'Search thousands of fixings, tools, and materials in under a second while selling individually or by trade box.',
      },
      {
        title: 'Dedicated trade pricing & fast invoicing',
        description:
          'Assign automatic trade discount tiers, generate instant VAT quotes, and keep contractor account histories organised.',
      },
      {
        title: 'Live visibility across shop, yard & web',
        description:
          'Keep counter shelves, warehouse bins, and your online DIY store perfectly synchronised with zero double-entry.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Deep Inventory',
        heading: 'Optimise warehouse, yard & counter stock across channels',
        body: 'Keep tens of thousands of hardware SKUs, pack sizes, and tool lines under strict control with bin-location clarity and automated supplier replenishment.',
        bullets: [
          'Bulk import large supplier catalogues and manage single vs box pack units',
          'Create automated purchase orders the moment core trade lines hit minimum thresholds',
          'Run fast barcode stock takes across aisles, storerooms, and yards',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Store manager tracking deep inventory counts and charts on tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Trade Analytics',
        heading: 'Smarter margin, supplier & category decisions',
        body: 'Monitor trade vs retail margins, track fastest-moving DIY departments, and forecast seasonal garden and decorating peaks with clear reports.',
        bullets: [
          'Compare retail shopper vs trade contractor spend and margin performance',
          'Spot high-turn consumables and seasonal DIY peaks early to stock ahead',
          'Audit stock valuation and supplier costs cleanly for accounting sync',
        ],
        imageUrl: IMG.founders,
        imageAlt: 'Business analytics and margin dashboard on laptop and tablet',
        linkLabel: 'Explore Accounting & Reports',
        linkHref: '/solutions/accounting',
      },
      {
        eyebrow: 'Trade & DIY Loyalty',
        heading: 'Stronger contractor & local DIY relationships',
        body: 'Give tradespeople fast counter recognition, automatic trade pricing groups, and instant invoice history while rewarding weekend DIYers with loyalty points.',
        bullets: [
          'Look up trade accounts by company name, phone, or card in under a second',
          'Apply automatic trade tier discounts and project quote pricing effortlessly',
          'Reward retail homeowners with loyalty points and seasonal project vouchers',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Store staff handing packed order and account card to smiling customer',
        linkLabel: 'Explore Customer Management',
        linkHref: '/solutions/customer-management',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Fast online hardware & DIY storefront with Click & Collect',
        body: 'Let contractors and homeowners check live local stock, order tools and materials online for 15-minute Click & Collect, and ask a Free AI Chatbot about specs.',
        bullets: [
          'Clean technical categories, brand filters, and instant SKU search',
          'Offer rapid trade counter Click & Collect plus local van delivery',
          'Suggest essential accessories, blades, and fixings automatically at checkout',
          'Free AI Chatbot with optional WhatsApp & Messenger trade inquiry automation',
        ],
        imageUrl: IMG.heroDevices,
        imageAlt: 'Modern E-commerce storefront across laptop and mobile devices',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Trade Counter POS',
        heading: 'Rapid counter lookup, quotes & VAT invoicing',
        body: 'Keep early-morning trade queues moving with instant barcode search, one-tap quotes converted to sales, deposits, and clean VAT invoices.',
        bullets: [
          'Search thousands of SKUs instantly by barcode, product code, or keyword',
          'Take deposits on special-order power tools and building materials',
          'Print or email full VAT invoices and sync daily journals straight to accounting',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fast contactless checkout at a modern retail counter',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'INDEPENDENT HARDWARE & DIY',
      quote:
        'Managing 12,000 hardware SKUs and trade pricing tiers used to be a nightmare. With Hike London, morning trade queues fly through and online Click & Collect grows every month.',
      author: 'Graham Foster',
      role: 'Director, Borough Hardware & Timber',
    },
    ctaHeading: 'Ready to modernise your hardware and DIY store?',
    ctaSubtitle:
      'See how Hike London handles deep catalogues, trade pricing, fast counter billing, and Click & Collect in one cloud system.',
  },

  angling: {
    heroTitle: 'Retail & E-commerce platform built for Angling & Tackle stores',
    introHeading: 'Streamline your angling & fishing tackle retail operations',
    introSubtitle:
      'Purpose-built for independent and multi-branch tackle shops managing thousands of rods, reels, rigs, lures, and bait lines across store counters, web, and marketplaces.',
    benefitCards: [
      {
        title: 'Tame thousands of small tackle variants',
        description:
          'Organise hook sizes, line weights, lure colours, and rod test curves effortlessly without duplicate SKUs or messy spreadsheets.',
      },
      {
        title: 'Sync store counter, web & eBay live',
        description:
          'Sell specialist rods, reels, and tackle online and in-store from one live stock pool so popular kit never oversells.',
      },
      {
        title: 'Grow passionate angler club loyalty',
        description:
          'Reward local club anglers with loyalty points, match-day perks, and digital gift vouchers redeemable everywhere.',
      },
    ],
    blocks: [
      {
        eyebrow: 'Tackle Inventory',
        heading: 'Optimise rods, reels, lures & bait stock across channels',
        body: 'Import supplier tackle ranges quickly, print tidy barcode labels for small terminal tackle packets, and keep branch and webstock synced in real time.',
        bullets: [
          'Manage size, breaking-strain, and lure colour matrices cleanly in one hub',
          'Print custom barcode tags for small packets, floats, and uncoded tackle',
          'Automate supplier reorders before peak spring and summer fishing seasons',
        ],
        imageUrl: IMG.inventory,
        imageAlt: 'Retail manager reviewing live stock metrics and barcode data on tablet',
        linkLabel: 'Explore Inventory Management',
        linkHref: '/solutions/inventory-management',
      },
      {
        eyebrow: 'Shop Insights',
        heading: 'Smarter seasonal tackle buying & reporting',
        body: 'Track top-selling carp, coarse, sea, and fly disciplines, compare store vs online revenue, and uncover your highest-margin tackle brands.',
        bullets: [
          'Identify bestselling rods, reels, and bait brands ahead of seasonal peaks',
          'Track weekend and early-morning rush hours to plan shop staffing smoothly',
          'Review slow-moving terminal tackle lines to bundle into starter kits',
        ],
        imageUrl: IMG.analytics,
        imageAlt: 'Angling retail sales and margin charts on laptop and tablet',
        linkLabel: 'Explore Plans & Reporting',
        linkHref: '/pricing',
      },
      {
        eyebrow: 'Angler Club Loyalty',
        heading: 'Build a loyal local angling community',
        body: 'Recognise club anglers at the counter, reward every bait and tackle visit with points, and share seasonal new-arrival offers effortlessly.',
        bullets: [
          'Run angler club VIP discounts and automated loyalty points online and in-store',
          'Offer branded digital and physical gift cards popular for birthdays and holidays',
          'Keep purchase history handy for matching spare spools, tips, and accessories',
        ],
        imageUrl: IMG.loyalty,
        imageAlt: 'Shop assistant handing a branded bag and loyalty card to a happy customer',
        linkLabel: 'Explore Loyalty Rewards',
        linkHref: '/solutions/loyalty-rewards',
      },
      {
        eyebrow: 'Bespoke E-commerce',
        heading: 'Specialist angling E-commerce built to convert',
        body: 'Showcase carp, coarse, predator, and sea fishing ranges on a fast, mobile-first online tackle store backed by live stock and a Free AI Chatbot.',
        bullets: [
          'Filter effortlessly by fishing discipline, brand, test curve, and weight',
          'Offer fast Click & Collect for pre-dawn trips plus tracked courier delivery',
          'Build rod-and-reel combo deals to increase average online order value',
          'Free AI Chatbot with optional Messenger, Facebook Comment & WhatsApp AI',
        ],
        imageUrl: IMG.heroDevices,
        imageAlt: 'Modern E-commerce storefront across laptop and mobile devices',
        linkLabel: 'Explore E-commerce Suite',
        linkHref: '/solutions/ecommerce',
      },
      {
        eyebrow: 'Tackle Counter POS',
        heading: 'Effortless counter checkout & bait sales',
        body: 'Ring up live bait, terminal tackle, and high-ticket bivvies in seconds with touch quick keys, barcode scanning, and layby deposit support.',
        bullets: [
          'Use quick tiles for fresh bait and scan barcodes for rods, reels, and lures',
          'Take deposits or split payments on high-ticket rods, poles, and bivvies',
          'Manage exchanges, gift vouchers, and angler club discounts in one tap',
        ],
        imageUrl: IMG.pos,
        imageAlt: 'Fast contactless tablet POS checkout at a modern shop counter',
        linkLabel: 'Explore Point of Sale',
        linkHref: '/solutions/point-of-sale',
      },
    ],
    testimonial: {
      brandLabel: 'SPECIALIST ANGLING & TACKLE RETAIL',
      quote:
        'From tiny terminal tackle packets to flagship rods and bivvies, Hike London keeps our entire shop and webstore synced. Weekend bait queues clear in seconds.',
      author: 'Mark Jenkins',
      role: 'Owner, Riverbend Angling Centre',
    },
    ctaHeading: 'Ready to elevate your angling and tackle shop?',
    ctaSubtitle:
      'Discover how Hike London unifies thousands of tackle SKUs, fast counter POS, angler loyalty, and bespoke E-commerce.',
  },
};

export function getIndustryRichDetail(slug: string, title: string): IndustryRichDetail {
  if (INDUSTRY_RICH_DETAILS[slug]) {
    return INDUSTRY_RICH_DETAILS[slug];
  }
  const fallback = INDUSTRY_RICH_DETAILS['clothing-and-footwear'];
  return {
    ...fallback,
    heroTitle: `Retail & E-commerce platform built for ${title}`,
    introHeading: `Streamline your ${title} operations`,
    ctaHeading: `Ready to elevate your ${title} business?`,
  };
}
