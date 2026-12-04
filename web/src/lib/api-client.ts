import type {
  AdminAuthResponse,
  AdminUserDTO,
  AnalyticsSummaryDTO,
  BlogPostDTO,
  BlogPostInput,
  ClientLogoDTO,
  DemoRequestDTO,
  DemoRequestInput,
  IndustryDTO,
  MediaAssetDTO,
  PartnerDTO,
  PricingPlanDTO,
  ProductDTO,
  ProductScreenshot,
  RoiCalculationInput,
  RoiCalculationResult,
  SiteContentMap,
  SolutionDTO,
  TestimonialDTO,
} from '@shared/types';

const ADMIN_TOKEN_STORAGE_KEY = 'hl_admin_token';

export function getStoredAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
}

export function setStoredAdminToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  } else {
    window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  }
}

function getApiBaseUrl() {
  if (typeof window === 'undefined') {
    return process.env.API_INTERNAL_URL
      ? `${process.env.API_INTERNAL_URL}/api/v1`
      : 'http://127.0.0.1:4000/api/v1';
  }
  return process.env.NEXT_PUBLIC_API_URL || '/api/v1';
}

async function fetchJson<T>(
  path: string,
  init?: RequestInit & { requireAuth?: boolean }
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };

  const token = getStoredAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function uploadImageFile(file: File): Promise<string> {
  const token = getStoredAdminToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Image upload failed');
  }
  const data = (await res.json()) as { url: string };
  return data.url;
}

export const apiClient = {
  // Admin Auth (HttpOnly signed session cookie + Bearer fallback)
  loginAdmin: (payload: { email: string; password: string }) =>
    fetchJson<AdminAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  registerAdmin: (payload: {
    fullName: string;
    email: string;
    password: string;
    companyName?: string;
    phone?: string;
  }) =>
    fetchJson<AdminAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logoutAdmin: () =>
    fetchJson<{ authenticated: boolean }>('/auth/logout', {
      method: 'POST',
    }),
  getAdminMe: () =>
    fetchJson<{
      authenticated: boolean;
      user?: {
        id: string;
        fullName: string;
        email: string;
        role: string;
        companyName?: string | null;
        phone?: string | null;
      };
      expiresAt?: string;
    }>('/auth/me'),
  updateAdminCredentials: (payload: {
    currentPassword?: string;
    fullName?: string;
    email?: string;
    companyName?: string;
    phone?: string;
    newPassword?: string;
  }) =>
    fetchJson<AdminAuthResponse>('/auth/credentials', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Solutions
  getSolutions: () => fetchJson<SolutionDTO[]>('/solutions'),
  getSolutionBySlug: (slug: string) => fetchJson<SolutionDTO>(`/solutions/${slug}`),
  updateSolutionMedia: (
    slug: string,
    payload: {
      title?: string;
      tagline?: string;
      summary?: string;
      highlights?: string[];
      metrics?: { label: string; value: string }[];
      youtubeUrl?: string | null;
      screenshots?: ProductScreenshot[];
    }
  ) =>
    fetchJson<SolutionDTO>(`/solutions/${slug}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Industries
  getIndustries: () => fetchJson<IndustryDTO[]>('/industries'),
  getIndustryBySlug: (slug: string) => fetchJson<IndustryDTO>(`/industries/${slug}`),
  updateIndustryMedia: (
    slug: string,
    payload: {
      title?: string;
      tagline?: string;
      summary?: string;
      painPoints?: string[];
      capabilities?: string[];
      coverImageUrl?: string | null;
      youtubeUrl?: string | null;
    }
  ) =>
    fetchJson<IndustryDTO>(`/industries/${slug}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Pricing
  getPricing: () => fetchJson<PricingPlanDTO[]>('/pricing'),
  updatePricingPlan: (
    id: string,
    payload: Partial<
      Pick<
        PricingPlanDTO,
        | 'name'
        | 'subtitle'
        | 'originalPrice'
        | 'salePrice'
        | 'badgeText'
        | 'ctaLabel'
        | 'isPopular'
        | 'features'
      >
    >
  ) =>
    fetchJson<PricingPlanDTO>(`/pricing/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Blogs (Public + Admin CRUD)
  getBlogPosts: () => fetchJson<BlogPostDTO[]>('/blog'),
  getBlogPostBySlug: (slug: string) => fetchJson<BlogPostDTO>(`/blog/${slug}`),
  createBlogPost: (payload: BlogPostInput) =>
    fetchJson<BlogPostDTO>('/blog', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateBlogPost: (id: string, payload: BlogPostInput) =>
    fetchJson<BlogPostDTO>(`/blog/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteBlogPost: (id: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`/blog/${id}`, {
      method: 'DELETE',
    }),

  // Testimonials
  getTestimonials: () => fetchJson<TestimonialDTO[]>('/testimonials'),

  // Partners (Public + Admin CRUD)
  getPartners: (category?: string) =>
    fetchJson<PartnerDTO[]>(
      category && category !== 'All'
        ? `/partners?category=${encodeURIComponent(category)}`
        : '/partners'
    ),
  createPartner: (payload: Omit<PartnerDTO, 'id'>) =>
    fetchJson<PartnerDTO>('/partners', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updatePartner: (id: string, payload: Omit<PartnerDTO, 'id'>) =>
    fetchJson<PartnerDTO>(`/partners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deletePartner: (id: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`/partners/${id}`, {
      method: 'DELETE',
    }),

  // Client Logos (Public + Admin CRUD)
  getClientLogos: () => fetchJson<ClientLogoDTO[]>('/clients'),
  createClientLogo: (payload: Omit<ClientLogoDTO, 'id'>) =>
    fetchJson<ClientLogoDTO>('/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateClientLogo: (id: string, payload: Partial<Omit<ClientLogoDTO, 'id'>>) =>
    fetchJson<ClientLogoDTO>(`/clients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteClientLogo: (id: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`/clients/${id}`, {
      method: 'DELETE',
    }),

  // Live Products & Sandbox Checkout (shared across E-commerce and POS sandboxes)
  getProducts: () => fetchJson<ProductDTO[]>('/products'),
  checkoutPos: (payload: {
    items: { productId: string; quantity: number }[];
    applyVipDiscount?: boolean;
    fulfillment?: 'COLLECT' | 'DELIVERY';
    paymentMethod?: 'CARD' | 'CASH' | 'GIFT_CARD';
  }) =>
    fetchJson<{
      id: string;
      receiptNo: string;
      subtotal: number;
      discount: number;
      shippingFee?: number;
      vatIncluded?: number;
      total: number;
      pointsEarned: number;
      paymentMethod: string;
      fulfillment?: 'COLLECT' | 'DELIVERY';
    }>('/products/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Demo Requests (with preferredDate & preferredTime)
  createDemoRequest: (payload: DemoRequestInput) =>
    fetchJson<DemoRequestDTO>('/demo-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getDemoRequests: () => fetchJson<DemoRequestDTO[]>('/demo-requests'),
  updateDemoRequestStatus: (
    id: string,
    status: 'NEW' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
  ) =>
    fetchJson<DemoRequestDTO>(`/demo-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteDemoRequest: (id: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`/demo-requests/${id}`, {
      method: 'DELETE',
    }),

  // ROI Calculator
  calculateRoi: (payload: RoiCalculationInput) =>
    fetchJson<RoiCalculationResult>('/roi/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Dynamic Site Content (100% CMS-driven Homepage & Footer)
  getSiteContent: () => fetchJson<SiteContentMap>('/site-content'),
  updateSiteContentSection: <K extends keyof SiteContentMap>(
    key: K,
    value: SiteContentMap[K]
  ) =>
    fetchJson<{ updatedKey: K; content: SiteContentMap }>(`/site-content/${key}`, {
      method: 'PUT',
      body: JSON.stringify(value),
    }),
  updateAllSiteContent: (content: Partial<SiteContentMap>) =>
    fetchJson<{ updatedCount: number; content: SiteContentMap }>('/site-content', {
      method: 'PUT',
      body: JSON.stringify(content),
    }),
  resetSiteContent: () =>
    fetchJson<{ reset: boolean; content: SiteContentMap }>('/site-content/reset', {
      method: 'POST',
    }),

  // Visitor Analytics
  recordPageVisit: (payload: {
    path: string;
    visitorId: string;
    deviceType: 'desktop' | 'mobile' | 'tablet';
    referrer?: string | null;
  }) =>
    fetchJson<{ recorded: boolean }>('/analytics/visit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAnalyticsSummary: (days = 14) =>
    fetchJson<AnalyticsSummaryDTO>(`/analytics/summary?days=${days}`),

  // Registered Users Directory (Admin only)
  getUsers: () => fetchJson<AdminUserDTO[]>('/auth/users'),
  deleteUser: (id: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`/auth/users/${id}`, {
      method: 'DELETE',
    }),

  // Media Library (Admin only, Next.js /api/media route)
  getMediaAssets: async (): Promise<MediaAssetDTO[]> => {
    const token = getStoredAdminToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch('/api/media', { headers, credentials: 'include', cache: 'no-store' });
    if (!res.ok) throw new Error('Unable to load media library');
    return (await res.json()) as MediaAssetDTO[];
  },
  deleteMediaAsset: async (filename: string): Promise<void> => {
    const token = getStoredAdminToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`/api/media?file=${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers,
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Unable to delete media file');
  },

  // Authenticated Dataset Export Download Helper
  downloadExport: async (
    dataset: 'visitors' | 'demos' | 'users' | 'blogs' | 'pricing' | 'orders' | 'site-content',
    format: 'csv' | 'json' = 'csv'
  ): Promise<void> => {
    const token = getStoredAdminToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const url = `${getApiBaseUrl()}/exports/${dataset}?format=${format}`;
    const res = await fetch(url, { headers, credentials: 'include', cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Export failed. Please ensure your session is active.');
    }
    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/);
    const filename =
      match?.[1] || `hike-london-${dataset}.${dataset === 'site-content' ? 'json' : format}`;
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  },
};
