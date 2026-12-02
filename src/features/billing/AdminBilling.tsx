import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Save, Lock, RefreshCw } from "lucide-react";
import {
  AdminBillingConfigResponse,
  fetchAdminBillingConfig,
  ModelPricingRate,
  updateAdminBillingSettings,
  updateAdminModelRate,
} from "@/lib/api/billing";
import { emitWalletUpdated } from "@/hooks/useWallet";
import { toast } from "sonner";

const AdminBilling = () => {
  const [adminKey, setAdminKey] = useState<string>(() => sessionStorage.getItem("cloop_billing_admin_key") || "");
  const [data, setData] = useState<AdminBillingConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingRateId, setSavingRateId] = useState<number | null>(null);
  const [authError, setAuthError] = useState("");

  // Editable form state
  const [usdToInr, setUsdToInr] = useState("92.8");
  const [marginPct, setMarginPct] = useState("60");
  const [marginMode, setMarginMode] = useState<"gross_margin" | "markup">("gross_margin");
  const [freeTrialInr, setFreeTrialInr] = useState("15");
  const [minStartInr, setMinStartInr] = useState("0.5");
  const [enforceWallet, setEnforceWallet] = useState(true);
  const [rateEdits, setRateEdits] = useState<Record<number, { hit: string; miss: string; out: string }>>({});

  const loadConfig = useCallback(async (keyOverride?: string) => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetchAdminBillingConfig(keyOverride ?? adminKey);
      setData(res);
      setUsdToInr(String(res.settings.usd_to_inr));
      setMarginPct(String(res.settings.target_margin_percent));
      setMarginMode(res.settings.margin_mode);
      setFreeTrialInr(String(res.settings.free_trial_inr));
      setMinStartInr(String(res.settings.min_balance_to_start_inr));
      setEnforceWallet(Boolean(res.settings.enforce_wallet_balance));

      const map: Record<number, { hit: string; miss: string; out: string }> = {};
      res.rates.forEach((r) => {
        map[r.id] = {
          hit: String(r.input_cache_hit_usd_per_1m),
          miss: String(r.input_cache_miss_usd_per_1m),
          out: String(r.output_usd_per_1m),
        };
      });
      setRateEdits(map);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Failed to load admin config.");
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const handleUnlockWithKey = () => {
    sessionStorage.setItem("cloop_billing_admin_key", adminKey);
    void loadConfig(adminKey);
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await updateAdminBillingSettings(
        {
          usd_to_inr: Number(usdToInr),
          target_margin_percent: Number(marginPct),
          margin_mode: marginMode,
          free_trial_inr: Number(freeTrialInr),
          min_balance_to_start_inr: Number(minStartInr),
          enforce_wallet_balance: enforceWallet,
        },
        adminKey
      );
      emitWalletUpdated();
      toast.success("Database billing FX & margin settings updated!");
      await loadConfig();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveRate = async (rate: ModelPricingRate) => {
    const edited = rateEdits[rate.id];
    if (!edited) return;
    setSavingRateId(rate.id);
    try {
      await updateAdminModelRate(
        rate.id,
        {
          input_cache_hit_usd_per_1m: Number(edited.hit),
          input_cache_miss_usd_per_1m: Number(edited.miss),
          output_usd_per_1m: Number(edited.out),
        },
        adminKey
      );
      emitWalletUpdated();
      toast.success(`Updated ${rate.model_name} (${rate.pricing_period}) rate in DB.`);
      await loadConfig();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update rate.");
    } finally {
      setSavingRateId(null);
    }
  };

  return (
    <DashboardLayout title="Admin: Currency & Token Rate Controls">
      <div className="max-w-5xl mx-auto space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-zinc-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading DB billing config...
          </div>
        ) : authError ? (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="w-4 h-4" /> Billing Admin Access
              </CardTitle>
              <CardDescription className="text-xs">{authError}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Label htmlFor="admin-key-input">X-Billing-Admin-Key (or add user ID to ADMIN_USER_IDS)</Label>
              <Input
                id="admin-key-input"
                type="password"
                placeholder="Enter BILLING_ADMIN_KEY"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
              />
              <Button onClick={handleUnlockWithKey} className="w-full bg-black text-white hover:bg-zinc-800">
                Unlock Rate Controls
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Platform Totals */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Wallets Active</div>
                  <div className="text-xl font-bold">{data?.platform_totals.wallet_users ?? 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Total Top-Ups</div>
                  <div className="text-xl font-bold text-emerald-700">₹{(data?.platform_totals.total_topups_inr ?? 0).toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Provider AI COGS</div>
                  <div className="text-xl font-bold">₹{(data?.platform_totals.total_provider_cost_inr ?? 0).toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Total Billed (w/ Margin)</div>
                  <div className="text-xl font-bold">₹{(data?.platform_totals.total_billed_inr ?? 0).toFixed(2)}</div>
                </CardContent>
              </Card>
            </div>

            {/* FX Rate & Margin Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Exchange Rate & Margin Controls (`billing_settings`)</CardTitle>
                  <CardDescription className="text-xs">
                    Live database values — updates apply across all token cost calculations within 30s (immediate on save)
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => void loadConfig()}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fx-usd-inr">1 USD to INR (₹)</Label>
                    <Input id="fx-usd-inr" type="number" step="0.1" value={usdToInr} onChange={(e) => setUsdToInr(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="target-margin-pct">Target Margin (%)</Label>
                    <Input id="target-margin-pct" type="number" step="1" value={marginPct} onChange={(e) => setMarginPct(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="margin-mode-select">Margin Formula</Label>
                    <select
                      id="margin-mode-select"
                      value={marginMode}
                      onChange={(e) => setMarginMode(e.target.value as "gross_margin" | "markup")}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="gross_margin">Gross Margin: cost / (1 - m)</option>
                      <option value="markup">Markup: cost * (1 + m)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="free-trial-inr">New User Free Trial (₹)</Label>
                    <Input id="free-trial-inr" type="number" step="1" value={freeTrialInr} onChange={(e) => setFreeTrialInr(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="min-start-inr">Min Balance to Run AI (₹)</Label>
                    <Input id="min-start-inr" type="number" step="0.1" value={minStartInr} onChange={(e) => setMinStartInr(e.target.value)} />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enforceWallet}
                        onChange={(e) => setEnforceWallet(e.target.checked)}
                        className="w-4 h-4 rounded"
                      />
                      Enforce Wallet Balance (402 Guard)
                    </label>
                  </div>
                </div>

                <Button
                  onClick={() => void handleSaveSettings()}
                  disabled={savingSettings}
                  className="bg-black text-white hover:bg-zinc-800"
                >
                  {savingSettings ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Global Settings
                </Button>
              </CardContent>
            </Card>

            {/* Per-Model Token Rates Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Provider Model Token Rates (`ai_model_pricing_rates` USD / 1M)</CardTitle>
                <CardDescription className="text-xs">
                  Edit cache-hit input, cache-miss input, or output rates directly in PostgreSQL
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b text-left text-zinc-500">
                        <th className="py-2 pr-3">Provider / Model</th>
                        <th className="py-2 pr-3">Period</th>
                        <th className="py-2 pr-3">Cache Hit ($/1M)</th>
                        <th className="py-2 pr-3">Cache Miss ($/1M)</th>
                        <th className="py-2 pr-3">Output ($/1M)</th>
                        <th className="py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.rates || []).map((r) => {
                        const rowEdit = rateEdits[r.id] || {
                          hit: String(r.input_cache_hit_usd_per_1m),
                          miss: String(r.input_cache_miss_usd_per_1m),
                          out: String(r.output_usd_per_1m),
                        };
                        return (
                          <tr key={r.id} className="border-b border-zinc-100">
                            <td className="py-2 pr-3 font-medium">
                              {r.provider} / {r.model_name}
                            </td>
                            <td className="py-2 pr-3 text-zinc-600">{r.pricing_period}</td>
                            <td className="py-2 pr-3">
                              <Input
                                type="number"
                                step="0.001"
                                className="h-8 w-24 text-xs"
                                value={rowEdit.hit}
                                onChange={(e) =>
                                  setRateEdits((prev) => ({
                                    ...prev,
                                    [r.id]: { ...rowEdit, hit: e.target.value },
                                  }))
                                }
                              />
                            </td>
                            <td className="py-2 pr-3">
                              <Input
                                type="number"
                                step="0.001"
                                className="h-8 w-24 text-xs"
                                value={rowEdit.miss}
                                onChange={(e) =>
                                  setRateEdits((prev) => ({
                                    ...prev,
                                    [r.id]: { ...rowEdit, miss: e.target.value },
                                  }))
                                }
                              />
                            </td>
                            <td className="py-2 pr-3">
                              <Input
                                type="number"
                                step="0.01"
                                className="h-8 w-24 text-xs"
                                value={rowEdit.out}
                                onChange={(e) =>
                                  setRateEdits((prev) => ({
                                    ...prev,
                                    [r.id]: { ...rowEdit, out: e.target.value },
                                  }))
                                }
                              />
                            </td>
                            <td className="py-2 text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={savingRateId === r.id}
                                onClick={() => void handleSaveRate(r)}
                              >
                                {savingRateId === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save"}
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminBilling;
