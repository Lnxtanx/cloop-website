import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Wallet,
  Plus,
  Loader2,
  ArrowDownRight,
  ArrowUpRight,
  SlidersHorizontal,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { TopUpModal } from "@/components/billing/TopUpModal";
import {
  createPaymentOrder,
  reportRazorpayPaymentFailed,
  TopupPack,
  verifyRazorpayPayment,
} from "@/lib/api/billing";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { toast } from "sonner";

const Billing = () => {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useWallet(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [customInr, setCustomInr] = useState("");
  const [payingTarget, setPayingTarget] = useState<string | null>(null);

  const handleCheckout = async (opts: { pack?: TopupPack; customAmountInr?: number }) => {
    const key = opts.pack ? opts.pack.code : "custom";
    setPayingTarget(key);

    try {
      const payload = opts.pack
        ? { pack_code: opts.pack.code, currency: "INR" }
        : { amount: Math.round((opts.customAmountInr || 0) * 100), currency: "INR" };

      if (!opts.pack && (!Number.isFinite(payload.amount) || (payload.amount || 0) < 100)) {
        toast.error("Minimum top-up amount is ₹1.00 (100 paise).");
        setPayingTarget(null);
        return;
      }

      const order = await createPaymentOrder(payload);
      const razorpayKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || order.key_id || "").trim();
      if (!razorpayKey) {
        throw new Error("Razorpay public key (VITE_RAZORPAY_KEY_ID) is missing.");
      }

      let storedUser: { name?: string; email?: string; phone?: string } = {};
      try {
        storedUser = JSON.parse(localStorage.getItem("cloop_user") || "{}");
      } catch {}

      await openRazorpayCheckout({
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency,
        orderId: order.order_id,
        name: "Cloop Learning",
        description: opts.pack ? `${opts.pack.label} (₹${opts.pack.amount_inr})` : `Wallet Top-Up ₹${(order.amount / 100).toFixed(2)}`,
        prefill: {
          name: storedUser.name || undefined,
          email: storedUser.email && storedUser.email.includes("@") ? storedUser.email : undefined,
          contact: storedUser.phone || undefined,
        },
        onSuccess: async (resp) => {
          try {
            const verified = await verifyRazorpayPayment(resp);
            toast.success(`Payment verified! Added ₹${verified.credited_inr.toFixed(2)} to wallet.`);
            setCustomInr("");
            await refetch();
          } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Payment signature verification failed.");
          } finally {
            setPayingTarget(null);
          }
        },
        onDismiss: () => {
          setPayingTarget(null);
          toast("Checkout closed before completing payment.");
        },
        onFailure: (failure) => {
          setPayingTarget(null);
          const msg = failure?.error?.description || "Payment failed.";
          toast.error(msg);
          void reportRazorpayPaymentFailed({
            razorpay_order_id: order.order_id,
            error_code: failure?.error?.code,
            error_description: msg,
          });
        },
      });
    } catch (err: unknown) {
      setPayingTarget(null);
      toast.error(err instanceof Error ? err.message : "Unable to open Razorpay checkout.");
    }
  };

  const wallet = data?.wallet;
  const cfg = data?.pricing_config;
  const packs = data?.packs || [];
  const ledger = data?.ledger || [];
  const orders = data?.orders || [];

  return (
    <DashboardLayout title="Billing & Pay-As-You-Go Wallet">
      <div className="max-w-6xl mx-auto space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-zinc-500">
            <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading wallet & live tariff...
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div className="text-sm text-red-700">
                {error instanceof Error ? error.message : "Could not load billing summary."}
              </div>
              <Button variant="outline" size="sm" onClick={() => void refetch()}>
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Wallet Overview + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-2 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800 text-white border-zinc-800">
                <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-zinc-300 text-xs uppercase tracking-wider font-semibold">
                      <Wallet className="w-4 h-4" /> Pay-As-You-Go Balance
                    </div>
                    <div className="text-4xl font-extrabold tracking-tight">
                      ₹{(wallet?.balance_exact_inr ?? 0).toFixed(2)}
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-zinc-300 pt-1">
                      <span>Total Added: <strong>₹{(wallet?.lifetime_topup_inr ?? 0).toFixed(2)}</strong></span>
                      <span>Usage Spent: <strong>₹{(wallet?.lifetime_billed_inr ?? 0).toFixed(2)}</strong></span>
                      <span>FX Rate: <strong>$1 = ₹{cfg?.usd_to_inr?.toFixed(2)}</strong></span>
                      <span>Margin Rule: <strong>{cfg?.target_margin_percent}% ({cfg?.margin_mode === "markup" ? "Markup" : "Gross Margin"})</strong></span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      onClick={() => setModalOpen(true)}
                      className="bg-white text-black hover:bg-zinc-200 font-semibold"
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Add Balance
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate("/dashboard/admin/billing")}
                      className="border-zinc-600 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" /> Admin Rate Console
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Custom Top-Up</CardTitle>
                  <CardDescription className="text-xs">
                    Add any amount from ₹1 upward via Razorpay
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="Enter ₹ amount (e.g. 120)"
                    value={customInr}
                    onChange={(e) => setCustomInr(e.target.value)}
                  />
                  <Button
                    className="w-full bg-black hover:bg-zinc-800 text-white"
                    disabled={payingTarget !== null}
                    onClick={() => void handleCheckout({ customAmountInr: Number(customInr) })}
                  >
                    {payingTarget === "custom" ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Opening Razorpay...</>
                    ) : (
                      `Pay ₹${Number(customInr) > 0 ? Number(customInr).toFixed(0) : "..."}`
                    )}
                  </Button>
                  <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Deducts only actual token cost + margin per turn.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Preset Top-Up Packs */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base">Recommended Top-Up Packs</CardTitle>
                  <CardDescription className="text-xs">
                    Credits ₹ directly into your pay-as-you-go wallet — pay with UPI, Cards, or Netbanking
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => void refetch()} title="Refresh">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {packs.map((pack) => (
                    <div
                      key={pack.code}
                      className="rounded-xl border border-zinc-200 p-4 flex flex-col justify-between bg-white hover:border-zinc-400 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-2xl font-bold text-zinc-900">₹{pack.amount_inr}</span>
                          {pack.code === "monthly_275" && (
                            <Badge className="bg-black text-white text-[10px]">Popular</Badge>
                          )}
                        </div>
                        <div className="font-semibold text-sm text-zinc-800 mt-1">{pack.label}</div>
                        {pack.description && (
                          <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{pack.description}</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        className="mt-4 w-full bg-zinc-900 hover:bg-black text-white"
                        disabled={payingTarget !== null}
                        onClick={() => void handleCheckout({ pack })}
                      >
                        {payingTarget === pack.code ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          `Top Up ₹${pack.amount_inr}`
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Live Token Tariff + Ledger / Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Token Usage & Billing Ledger */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recent Wallet Activity</CardTitle>
                  <CardDescription className="text-xs">
                    Real-time token deductions (cost + margin) and Razorpay top-ups
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {ledger.length === 0 ? (
                    <p className="text-sm text-zinc-500 py-6 text-center">No wallet transactions yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {ledger.map((item, idx) => {
                        const isCredit = item.amount_inr >= 0;
                        return (
                          <div
                            key={item.id || idx}
                            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-100 p-2.5 text-xs"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className={`p-1.5 rounded-full shrink-0 ${isCredit ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-700"}`}>
                                {isCredit ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-zinc-900 truncate">
                                  {item.entry_type === "TOPUP"
                                    ? "Razorpay Wallet Top-Up"
                                    : item.entry_type === "TRIAL_GRANT"
                                    ? "Welcome Trial Credit"
                                    : `${item.feature_area || "AI"} ${item.sub_feature ? `/ ${item.sub_feature}` : ""}`}
                                </div>
                                <div className="text-zinc-500 truncate">
                                  {item.model_name
                                    ? `${item.model_name} (${item.pricing_period || "std"}) · Base ₹${(item.provider_cost_inr ?? 0).toFixed(3)}`
                                    : new Date(item.created_at).toLocaleString()}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className={`font-bold ${isCredit ? "text-emerald-700" : "text-zinc-900"}`}>
                                {isCredit ? `+₹${item.amount_inr.toFixed(2)}` : `-₹${Math.abs(item.amount_inr).toFixed(3)}`}
                              </div>
                              <div className="text-[10px] text-zinc-400">
                                Bal: ₹{item.balance_after_inr.toFixed(2)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Live DB Provider Rates + Razorpay Orders */}
              <div className="space-y-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Active Provider Rates (DB-Controlled)</CardTitle>
                    <CardDescription className="text-xs">
                      FX: <strong>1 USD = ₹{cfg?.usd_to_inr?.toFixed(2)}</strong> · Target:{" "}
                      <strong>{cfg?.target_margin_percent}% {cfg?.margin_mode === "markup" ? "Markup" : "Gross Margin"}</strong>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b text-zinc-500 text-left">
                            <th className="py-1.5 font-medium">Model (Period)</th>
                            <th className="py-1.5 font-medium">Cache Hit</th>
                            <th className="py-1.5 font-medium">Cache Miss</th>
                            <th className="py-1.5 font-medium">Output / 1M</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(cfg?.rates || []).map((r) => (
                            <tr key={r.id} className="border-b border-zinc-100">
                              <td className="py-1.5 font-medium text-zinc-800">
                                {r.model_name} <span className="text-zinc-400">({r.pricing_period})</span>
                              </td>
                              <td className="py-1.5 text-zinc-600">${r.input_cache_hit_usd_per_1m}</td>
                              <td className="py-1.5 text-zinc-600">${r.input_cache_miss_usd_per_1m}</td>
                              <td className="py-1.5 text-zinc-600">${r.output_usd_per_1m}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Razorpay Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {orders.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-4 text-center">No Razorpay orders yet.</p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {orders.map((ord) => (
                          <div key={ord.id} className="flex items-center justify-between text-xs border-b border-zinc-100 pb-2">
                            <div>
                              <div className="font-medium text-zinc-800">{ord.razorpay_order_id}</div>
                              <div className="text-zinc-400">{new Date(ord.created_at).toLocaleString()}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">₹{ord.amount_inr.toFixed(2)}</div>
                              <Badge variant={ord.status === "PAID" ? "default" : "secondary"} className="text-[10px]">
                                {ord.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>

      <TopUpModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        currentBalanceInr={wallet?.balance_exact_inr}
        onSuccess={() => void refetch()}
      />
    </DashboardLayout>
  );
};

export default Billing;
