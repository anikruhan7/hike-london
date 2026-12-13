export interface ProductScreenshot {
  title: string;
  caption: string;
  imageUrl: string;
}

export interface SolutionDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  youtubeUrl?: string | null;
  screenshots: ProductScreenshot[];
  highlights: string[];
  metrics: { label: string; value: string }[];
  sortOrder: number;
}

export interface IndustryDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  iconName: string;
  coverImageUrl?: string | null;
  youtubeUrl?: string | null;
  painPoints: string[];
  capabilities: string[];
  sortOrder: number;
}

export interface PricingPlanDTO {
  id: string;
  slug: string;
  packCode: string;
  name: string;
  subtitle: string;
  billingType: 'SUBSCRIPTION' | 'LIFETIME';
  originalPrice: number;
  salePrice: number;
  billingLabel: string;
  badgeText: string;
  currency: string;
  isPopular: boolean;
  ctaLabel: string;
  features: string[];
  sortOrder: number;
}

export interface BlogPostDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverVariant: string;
  coverImageUrl?: string | null;
  tags: string[];
  authorName: string;
  authorRole: string;
  readTimeMin: number;
  publishedAt: string;
}

export interface BlogPostInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverVariant?: string;
  coverImageUrl?: string;
  authorName: string;
  authorRole?: string;
  readTimeMin?: number;
  tags: string[];
}

export interface TestimonialDTO {
  id: string;
  companyName: string;
  companyTag: string;
  quote: string;
  authorName: string;
  authorRole: string;
  featured: boolean;
}

export interface PartnerDTO {
  id: string;
  name: string;
  category: string;
  description: string;
  badgeText: string;
  logoUrl?: string | null;
  featured: boolean;
}

export interface ClientLogoDTO {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string | null;
  sortOrder: number;
}

export interface ProductDTO {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stockOnHand: number;
  stockAllocated: number;
  loyaltyPoints: number;
  status: string;
  channels: string[];
}

export interface DemoRequestInput {
  fullName: string;
  workEmail: string;
  companyName: string;
  phone?: string;
  preferredDate?: string;
  preferredTime?: string;
  storeCount: string;
  interest: string;
  notes?: string;
  source?: string;
}

export interface DemoRequestDTO extends DemoRequestInput {
  id: string;
  status: string;
  createdAt: string;
}

export interface RoiCalculationInput {
  storeCount: number;
  monthlyOrders: number;
  staffHoursWeekly: number;
  averageOrderValue: number;
}

export interface RoiCalculationResult {
  monthlyHoursSaved: number;
  annualLaborSavings: number;
  projectedRevenueLift: number;
  totalAnnualImpact: number;
  estimatedPaybackWeeks: number;
  annualSoftwareCost?: number;
  roiMultiple?: number;
  liftPercent?: number;
}

export interface AdminUserDTO {
  id: string;
  fullName: string;
  email: string;
  role: string;
  companyName?: string | null;
  phone?: string | null;
  createdAt?: string;
}

export interface AdminAuthResponse {
  authenticated: boolean;
  token: string;
  expiresAt: string;
  user: AdminUserDTO;
}

export interface SiteHeroContent {
  badgeText: string;
  headlineBefore: string;
  headlineHighlight: string;
  headlineAfter: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  salesMetric: string;
  conversionMetric: string;
  ordersMetric: string;
  clickCollectMetric: string;
}

export interface SiteValuePropItem {
  title: string;
  description: string;
}

export interface SiteFeatureEcommerceContent {
  badgeText: string;
  heading: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  promoCodeLabel: string;
  launchOfferLabel: string;
}

export interface SiteFeatureSectionContent {
  heading: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
}

export interface SiteStatItem {
  target: number;
  decimals: number;
  suffix: string;
  label: string;
}

export interface SiteCtaBannerContent {
  badgeText: string;
  heading: string;
  description: string;
  buttonLabel: string;
}

export interface SiteContactFooterContent {
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  facebookUrl?: string;
  copyrightText: string;
}

export interface SiteFeaturedVideoContent {
  title: string;
  subtitle: string;
  youtubeUrl: string;
}

export interface SiteContentMap {
  hero: SiteHeroContent;
  logoStrip: { heading: string };
  valueProps: SiteValuePropItem[];
  featureEcommerce: SiteFeatureEcommerceContent;
  featureInventory: SiteFeatureSectionContent;
  statsStrip: SiteStatItem[];
  featurePos: SiteFeatureSectionContent;
  ctaBanner: SiteCtaBannerContent;
  contactFooter: SiteContactFooterContent;
  featuredVideo?: SiteFeaturedVideoContent;
}

export interface AnalyticsDailyPoint {
  date: string;
  label: string;
  views: number;
  visitors: number;
  demos: number;
}

export interface AnalyticsTopPage {
  path: string;
  label: string;
  views: number;
  sharePercent: number;
}

export interface AnalyticsDeviceSlice {
  device: 'desktop' | 'mobile' | 'tablet';
  label: string;
  count: number;
  percent: number;
}

export interface AnalyticsSourceItem {
  source: string;
  count: number;
  percent: number;
}

export interface AnalyticsRecentVisit {
  id: string;
  path: string;
  deviceType: string;
  referrer: string;
  createdAt: string;
}

export interface AnalyticsSummaryDTO {
  rangeDays: number;
  totals: {
    pageViews: number;
    uniqueVisitors: number;
    todayViews: number;
    demoRequests: number;
    registeredUsers: number;
    sandboxOrders: number;
    sandboxRevenue: number;
    conversionRate: number;
  };
  dailySeries: AnalyticsDailyPoint[];
  topPages: AnalyticsTopPage[];
  deviceBreakdown: AnalyticsDeviceSlice[];
  trafficSources: AnalyticsSourceItem[];
  recentVisits: AnalyticsRecentVisit[];
}

export interface MediaAssetDTO {
  filename: string;
  url: string;
  downloadUrl: string;
  sizeBytes: number;
  uploadedAt: string;
}
