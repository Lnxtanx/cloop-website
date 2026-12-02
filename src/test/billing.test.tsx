import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { toast } from "sonner";
import { PracticeModeProvider } from "@/contexts/PracticeModeContext";
import { TopUpModal } from "@/components/billing/TopUpModal";
import Billing from "@/features/billing/Billing";
import * as billingApi from "@/lib/api/billing";
import * as razorpayLib from "@/lib/razorpay";

vi.mock("sonner", () => {
  const toastFn = Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  });
  return { toast: toastFn };
});

vi.mock("@/lib/api/billing", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api/billing")>("@/lib/api/billing");
  return {
    ...actual,
    fetchBillingPacks: vi.fn(),
    fetchWalletSummary: vi.fn(),
    createPaymentOrder: vi.fn(),
    verifyRazorpayPayment: vi.fn(),
    reportRazorpayPaymentFailed: vi.fn(),
  };
});

vi.mock("@/lib/razorpay", () => ({
  openRazorpayCheckout: vi.fn(),
  loadRazorpayCheckoutScript: vi.fn().mockResolvedValue(true),
}));

describe("Pay-As-You-Go Razorpay Billing UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>();
    const storageMock: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    vi.stubGlobal("localStorage", storageMock);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ notifications: [], unreadCount: 0 }),
      })
    );
    localStorage.setItem("cloop_token", `hdr.${btoa(JSON.stringify({ name: "Vivek", exp: 9999999999 }))}.sig`);
    localStorage.setItem("cloop_user", JSON.stringify({ name: "Vivek", email: "vivek@test.com" }));

    vi.mocked(billingApi.fetchBillingPacks).mockResolvedValue({
      packs: [
        { code: "weekly_80", label: "Weekly Quick Pack", amount_paise: 8000, amount_inr: 80, bonus_inr: 0, currency: "INR" },
        { code: "monthly_275", label: "Monthly Pack", amount_paise: 27500, amount_inr: 275, bonus_inr: 0, currency: "INR" },
      ],
      pricing_config: {
        usd_to_inr: 92.8,
        target_margin_percent: 60,
        margin_mode: "gross_margin",
        gst_percent: 18,
        gst_inclusive: true,
        min_topup_paise: 100,
        rates: [],
      },
    });
  });

  it("completes Razorpay checkout order creation -> modal success -> signature verification", async () => {
    vi.mocked(billingApi.createPaymentOrder).mockResolvedValue({
      order_id: "order_test_275",
      amount: 27500,
      currency: "INR",
      key_id: "rzp_test_U6kjZ09zDPluer",
    });

    vi.mocked(billingApi.verifyRazorpayPayment).mockResolvedValue({
      success: true,
      verified: true,
      order_id: "order_test_275",
      payment_id: "pay_test_1",
      credited_inr: 275,
      wallet: {
        user_id: 1,
        balance_inr: 290,
        balance_exact_inr: 290,
        lifetime_topup_inr: 275,
        lifetime_billed_inr: 0,
        lifetime_provider_cost_inr: 0,
        trial_claimed: true,
        low_balance: false,
        can_start_ai: true,
      },
    });

    vi.mocked(razorpayLib.openRazorpayCheckout).mockImplementation(async (opts) => {
      await opts.onSuccess({
        razorpay_order_id: "order_test_275",
        razorpay_payment_id: "pay_test_1",
        razorpay_signature: "sig_valid",
      });
    });

    const onSuccess = vi.fn();
    const onOpenChange = vi.fn();

    render(<TopUpModal open={true} onOpenChange={onOpenChange} currentBalanceInr={15} onSuccess={onSuccess} />);

    const payBtn = await screen.findByRole("button", { name: /Pay ₹275\.00 via Razorpay/i });
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(billingApi.createPaymentOrder).toHaveBeenCalledWith({ pack_code: "monthly_275", currency: "INR" });
      expect(billingApi.verifyRazorpayPayment).toHaveBeenCalledWith({
        razorpay_order_id: "order_test_275",
        razorpay_payment_id: "pay_test_1",
        razorpay_signature: "sig_valid",
      });
      expect(onSuccess).toHaveBeenCalledWith(290);
    });
  });

  it("renders Billing page with live wallet balance, DB FX rate, and token ledger", async () => {
    vi.mocked(billingApi.fetchWalletSummary).mockResolvedValue({
      wallet: {
        user_id: 1,
        balance_inr: 275,
        balance_exact_inr: 275,
        lifetime_topup_inr: 275,
        lifetime_billed_inr: 4.76,
        lifetime_provider_cost_inr: 1.9,
        trial_claimed: true,
        low_balance: false,
        can_start_ai: true,
      },
      pricing_config: {
        usd_to_inr: 92.8,
        target_margin_percent: 60,
        margin_mode: "gross_margin",
        gst_percent: 18,
        gst_inclusive: true,
        min_topup_paise: 100,
        rates: [
          {
            id: 1,
            provider: "deepseek",
            model_name: "deepseek-flash",
            pricing_period: "peak",
            input_cache_hit_usd_per_1m: 0.006,
            input_cache_miss_usd_per_1m: 0.3,
            output_usd_per_1m: 1.2,
            is_active: true,
          },
        ],
      },
      packs: [
        { code: "weekly_80", label: "Weekly Quick Pack", amount_paise: 8000, amount_inr: 80, bonus_inr: 0, currency: "INR" },
      ],
      ledger: [
        {
          id: "1",
          entry_type: "AI_DEBIT",
          amount_inr: -0.859,
          balance_after_inr: 274.141,
          feature_area: "tutor-core",
          sub_feature: "dialogue-generator",
          model_name: "deepseek-flash",
          pricing_period: "peak",
          provider_cost_inr: 0.344,
          created_at: new Date().toISOString(),
        },
      ],
      orders: [],
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <PracticeModeProvider>
          <MemoryRouter>
            <Billing />
          </MemoryRouter>
        </PracticeModeProvider>
      </QueryClientProvider>
    );

    const balanceMatches = await screen.findAllByText(/₹275\.00/);
    expect(balanceMatches.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/\$1 = ₹92\.80/)).toBeInTheDocument();
    expect(screen.getByText(/Weekly Quick Pack/)).toBeInTheDocument();
    expect(screen.getByText(/tutor-core \/ dialogue-generator/)).toBeInTheDocument();
  });

  it("handles Razorpay modal dismiss without calling verify", async () => {
    vi.mocked(billingApi.createPaymentOrder).mockResolvedValue({
      order_id: "order_dismiss_1",
      amount: 27500,
      currency: "INR",
      key_id: "rzp_test_U6kjZ09zDPluer",
    });

    vi.mocked(razorpayLib.openRazorpayCheckout).mockImplementation(async (opts) => {
      opts.onDismiss?.();
    });

    render(<TopUpModal open={true} onOpenChange={vi.fn()} currentBalanceInr={15} />);

    const payBtn = await screen.findByRole("button", { name: /Pay ₹275\.00 via Razorpay/i });
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith("Payment cancelled", {
        description: "No amount was deducted.",
      });
    });
    expect(billingApi.verifyRazorpayPayment).not.toHaveBeenCalled();
  });

  it("reports payment.failed and renders error message", async () => {
    vi.mocked(billingApi.createPaymentOrder).mockResolvedValue({
      order_id: "order_fail_1",
      amount: 27500,
      currency: "INR",
      key_id: "rzp_test_U6kjZ09zDPluer",
    });
    vi.mocked(billingApi.reportRazorpayPaymentFailed).mockResolvedValue({ ok: true });

    vi.mocked(razorpayLib.openRazorpayCheckout).mockImplementation(async (opts) => {
      opts.onFailure?.({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Card declined in test mode",
        },
      });
    });

    render(<TopUpModal open={true} onOpenChange={vi.fn()} currentBalanceInr={15} />);

    const payBtn = await screen.findByRole("button", { name: /Pay ₹275\.00 via Razorpay/i });
    fireEvent.click(payBtn);

    await waitFor(() => {
      expect(billingApi.reportRazorpayPaymentFailed).toHaveBeenCalledWith({
        razorpay_order_id: "order_fail_1",
        error_code: "BAD_REQUEST_ERROR",
        error_description: "Card declined in test mode",
      });
    });
    expect(await screen.findByText(/Card declined in test mode/i)).toBeInTheDocument();
  });
});
