import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wallet, ShieldCheck, AlertCircle } from "lucide-react";
import {
  createPaymentOrder,
  fetchBillingPacks,
  reportRazorpayPaymentFailed,
  TopupPack,
  verifyRazorpayPayment,
} from "@/lib/api/billing";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { emitWalletUpdated } from "@/hooks/useWallet";
import { toast } from "sonner";

interface TopUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentBalanceInr?: number;
  requiredInr?: number;
  reasonMessage?: string;
  onSuccess?: (newBalanceInr: number) => void;
}

const DEFAULT_PACKS: TopupPack[] = [
  { code: "weekly_80", label: "Weekly Quick Pack", amount_paise: 8000, amount_inr: 80, bonus_inr: 0, currency: "INR" },
  { code: "starter_199", label: "Starter Pack", amount_paise: 19900, amount_inr: 199, bonus_inr: 0, currency: "INR" },
  { code: "monthly_275", label: "Monthly Pack", amount_paise: 27500, amount_inr: 275, bonus_inr: 0, currency: "INR" },
  { code: "regular_599", label: "Study Plus Pack", amount_paise: 59900, amount_inr: 599, bonus_inr: 0, currency: "INR" },
];

export function TopUpModal({
  open,
  onOpenChange,
  currentBalanceInr,
  requiredInr,
  reasonMessage,
  onSuccess,
}: TopUpModalProps) {
  const [packs, setPacks] = useState<TopupPack[]>(DEFAULT_PACKS);
  const [selectedPackCode, setSelectedPackCode] = useState<string>("monthly_275");
  const [customInr, setCustomInr] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    setError("");
    fetchBillingPacks()
      .then((res) => {
        if (Array.isArray(res.packs) && res.packs.length > 0) {
          setPacks(res.packs);
        }
      })
      .catch(() => {});
  }, [open]);

  const parsedCustom = customInr.trim() ? Number(customInr.trim()) : null;
  const activePack = packs.find((p) => p.code === selectedPackCode);
  const displayAmountInr = parsedCustom && parsedCustom > 0 ? parsedCustom : activePack?.amount_inr || 275;

  const handlePay = async () => {
    setError("");
    if (parsedCustom !== null && (!Number.isFinite(parsedCustom) || parsedCustom < 1)) {
      setError("Minimum top-up amount is ₹1.00 (100 paise).");
      return;
    }

    setIsProcessing(true);
    try {
      const orderPayload =
        parsedCustom !== null
          ? { amount: Math.round(parsedCustom * 100), currency: "INR" }
          : { pack_code: selectedPackCode, currency: "INR" };

      const order = await createPaymentOrder(orderPayload);
      const razorpayKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || order.key_id || "").trim();
      if (!razorpayKey) {
        throw new Error("Razorpay public key (VITE_RAZORPAY_KEY_ID) is not configured.");
      }

      let storedUser: { name?: string; email?: string; phone?: string } = {};
      try {
        storedUser = JSON.parse(localStorage.getItem("cloop_user") || "{}");
      } catch {
        storedUser = {};
      }

      await openRazorpayCheckout({
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency,
        orderId: order.order_id,
        name: "Cloop Learning",
        description: `Add ₹${(order.amount / 100).toFixed(2)} Pay-As-You-Go AI Credits`,
        prefill: {
          name: storedUser.name || undefined,
          email: storedUser.email && storedUser.email.includes("@") ? storedUser.email : undefined,
          contact: storedUser.phone || undefined,
        },
        onSuccess: async (rzpResponse) => {
          try {
            const verified = await verifyRazorpayPayment(rzpResponse);
            emitWalletUpdated();
            toast.success(`Added ₹${verified.credited_inr.toFixed(2)}! New balance: ₹${verified.wallet.balance_inr.toFixed(2)}`);
            onSuccess?.(verified.wallet.balance_inr);
            onOpenChange(false);
          } catch (verifyErr: unknown) {
            const msg = verifyErr instanceof Error ? verifyErr.message : "Payment signature verification failed.";
            setError(msg);
            toast.error(msg);
          } finally {
            setIsProcessing(false);
          }
        },
        onDismiss: () => {
          setIsProcessing(false);
          toast("Payment cancelled", { description: "No amount was deducted." });
        },
        onFailure: (failure) => {
          setIsProcessing(false);
          const desc = failure?.error?.description || "Payment failed. Please try another method.";
          setError(desc);
          toast.error(desc);
          void reportRazorpayPaymentFailed({
            razorpay_order_id: order.order_id,
            error_code: failure?.error?.code,
            error_description: desc,
          });
        },
      });
    } catch (err: unknown) {
      setIsProcessing(false);
      const msg = err instanceof Error ? err.message : "Unable to start Razorpay checkout.";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isProcessing && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-zinc-900">
            <Wallet className="w-5 h-5" />
            Add Pay-As-You-Go Balance
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-zinc-600">
            {reasonMessage || "Only pay for actual AI tokens consumed. Your unused wallet balance never expires."}
          </DialogDescription>
        </DialogHeader>

        {(currentBalanceInr !== undefined || requiredInr !== undefined) && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 flex items-center justify-between">
            <span>Current balance: <strong>₹{(currentBalanceInr ?? 0).toFixed(2)}</strong></span>
            {requiredInr !== undefined && <span>Min required: <strong>₹{requiredInr.toFixed(2)}</strong></span>}
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {packs.slice(0, 4).map((pack) => {
              const isSelected = !customInr.trim() && selectedPackCode === pack.code;
              return (
                <button
                  key={pack.code}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    setCustomInr("");
                    setSelectedPackCode(pack.code);
                    setError("");
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-black bg-zinc-900 text-white shadow-sm"
                      : "border-zinc-200 bg-zinc-50 hover:border-zinc-400 text-zinc-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold">₹{pack.amount_inr}</span>
                    {pack.code === "monthly_275" && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Popular</Badge>
                    )}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isSelected ? "text-zinc-300" : "text-zinc-500"}`}>
                    {pack.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700" htmlFor="custom-topup-inr">
              Or enter custom amount (₹1 minimum)
            </label>
            <Input
              id="custom-topup-inr"
              type="number"
              min={1}
              step="1"
              placeholder="e.g. 150"
              value={customInr}
              disabled={isProcessing}
              onChange={(e) => {
                setCustomInr(e.target.value);
                setError("");
              }}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="button"
            onClick={() => void handlePay()}
            disabled={isProcessing}
            className="w-full h-11 bg-black hover:bg-zinc-800 text-white font-semibold"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing Razorpay Checkout...
              </>
            ) : (
              `Pay ₹${displayAmountInr.toFixed(2)} via Razorpay`
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Secured by Razorpay Standard Checkout (UPI, Cards, Netbanking)
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
