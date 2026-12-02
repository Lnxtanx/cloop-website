const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://api.cloopapp.com";

export interface ModelPricingRate {
  id: number;
  provider: string;
  model_name: string;
  pricing_period: string;
  input_cache_hit_usd_per_1m: number;
  input_cache_miss_usd_per_1m: number;
  output_usd_per_1m: number;
  is_active: boolean;
  notes?: string;
  updated_at?: string;
}

export interface TopupPack {
  id?: number;
  code: string;
  label: string;
  amount_paise: number;
  amount_inr: number;
  bonus_inr: number;
  currency: string;
  description?: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface WalletInfo {
  user_id: number;
  balance_inr: number;
  balance_exact_inr: number;
  lifetime_topup_inr: number;
  lifetime_billed_inr: number;
  lifetime_provider_cost_inr: number;
  trial_claimed: boolean;
  low_balance: boolean;
  can_start_ai: boolean;
  updated_at?: string;
}

export interface WalletLedgerEntry {
  id: string | null;
  entry_type: "TOPUP" | "TRIAL_GRANT" | "AI_DEBIT" | "REFUND" | "ADMIN_ADJUST" | string;
  amount_inr: number;
  balance_after_inr: number;
  feature_area?: string | null;
  sub_feature?: string | null;
  provider?: string | null;
  model_name?: string | null;
  pricing_period?: string | null;
  provider_cost_usd?: number | null;
  provider_cost_inr?: number | null;
  usd_to_inr_snapshot?: number | null;
  margin_percent_snapshot?: number | null;
  margin_mode_snapshot?: string | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}

export interface PaymentOrderSummary {
  id: number;
  pack_code?: string | null;
  razorpay_order_id: string;
  razorpay_payment_id?: string | null;
  receipt: string;
  amount_paise: number;
  amount_inr: number;
  wallet_credit_inr: number;
  gst_paise: number;
  currency: string;
  status: string;
  verified_at?: string | null;
  created_at: string;
}

export interface PricingConfigSummary {
  usd_to_inr: number;
  target_margin_percent: number;
  margin_mode: "gross_margin" | "markup";
  gst_percent: number;
  gst_inclusive: boolean;
  min_topup_paise: number;
  min_topup_inr?: number;
  free_trial_inr?: number;
  min_balance_to_start_inr?: number;
  low_balance_warning_inr?: number;
  enforce_wallet_balance?: boolean;
  rates: ModelPricingRate[];
}

export interface WalletSummaryResponse {
  wallet: WalletInfo;
  pricing_config: PricingConfigSummary;
  packs: TopupPack[];
  ledger: WalletLedgerEntry[];
  orders: PaymentOrderSummary[];
}

export interface CreateOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  receipt?: string;
  key_id?: string;
  pack_code?: string | null;
  gst_paise?: number;
  wallet_credit_inr?: number;
}

export interface VerifyPaymentResponse {
  success: boolean;
  verified: boolean;
  already_credited?: boolean;
  order_id: string;
  payment_id: string;
  credited_inr: number;
  wallet: WalletInfo;
}

export interface AdminBillingConfigResponse {
  settings: {
    usd_to_inr: number;
    target_margin_percent: number;
    margin_mode: "gross_margin" | "markup";
    gst_percent: number;
    gst_inclusive: boolean;
    min_topup_paise: number;
    free_trial_inr: number;
    min_balance_to_start_inr: number;
    low_balance_warning_inr: number;
    enforce_wallet_balance: boolean;
    updated_at?: string | null;
  };
  rates: ModelPricingRate[];
  packs: TopupPack[];
  platform_totals: {
    wallet_users: number;
    total_wallet_balance_inr: number;
    total_topups_inr: number;
    total_billed_inr: number;
    total_provider_cost_inr: number;
  };
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("cloop_token");
  if (!token) {
    throw new Error("Please log in to continue.");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchWalletSummary(limit = 30): Promise<WalletSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/api/billing/wallet?limit=${limit}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to load wallet");
  }
  return data;
}

export async function fetchBillingPacks(): Promise<{ packs: TopupPack[]; pricing_config: PricingConfigSummary }> {
  const response = await fetch(`${API_BASE_URL}/api/billing/packs`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to load pricing packs");
  }
  return data;
}

export async function createPaymentOrder(payload: {
  amount?: number;
  amount_inr?: number;
  pack_code?: string;
  currency?: string;
  receipt?: string;
}): Promise<CreateOrderResponse> {
  const response = await fetch(`${API_BASE_URL}/api/create-order`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Could not create Razorpay order");
  }
  return data;
}

export async function verifyRazorpayPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<VerifyPaymentResponse> {
  const response = await fetch(`${API_BASE_URL}/api/verify-payment`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Payment signature verification failed");
  }
  return data;
}

export async function reportRazorpayPaymentFailed(payload: {
  razorpay_order_id: string;
  error_code?: string;
  error_description?: string;
}): Promise<void> {
  await fetch(`${API_BASE_URL}/api/billing/payment-failed`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  }).catch(() => {});
}

export async function fetchAdminBillingConfig(adminKey?: string): Promise<AdminBillingConfigResponse> {
  const headers: Record<string, string> = { ...(getAuthHeaders() as Record<string, string>) };
  if (adminKey?.trim()) headers["X-Billing-Admin-Key"] = adminKey.trim();

  const response = await fetch(`${API_BASE_URL}/api/billing/admin/config`, {
    method: "GET",
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch admin billing settings");
  }
  return data;
}

export async function updateAdminBillingSettings(
  patch: Partial<AdminBillingConfigResponse["settings"]>,
  adminKey?: string
): Promise<{ success: boolean; settings: AdminBillingConfigResponse["settings"] }> {
  const headers: Record<string, string> = { ...(getAuthHeaders() as Record<string, string>) };
  if (adminKey?.trim()) headers["X-Billing-Admin-Key"] = adminKey.trim();

  const response = await fetch(`${API_BASE_URL}/api/billing/admin/settings`, {
    method: "PUT",
    headers,
    body: JSON.stringify(patch),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to update billing settings");
  }
  return data;
}

export async function updateAdminModelRate(
  rateId: number,
  patch: Partial<ModelPricingRate>,
  adminKey?: string
): Promise<{ success: boolean; rate: ModelPricingRate }> {
  const headers: Record<string, string> = { ...(getAuthHeaders() as Record<string, string>) };
  if (adminKey?.trim()) headers["X-Billing-Admin-Key"] = adminKey.trim();

  const response = await fetch(`${API_BASE_URL}/api/billing/admin/rates/${rateId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(patch),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to update model pricing rate");
  }
  return data;
}
