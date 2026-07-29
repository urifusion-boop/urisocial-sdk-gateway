"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const BC = "#CD1B78";

const I = ({ n, s = 20 }: { n: string; s?: number }) => {
  const paths: Record<string, string> = {
    card: "M21 4H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z",
    trend: "M23 6l-9.5 9.5-5-5L1 18",
    calendar: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    alert: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 8v4M12 16h.01",
    check: "M20 6L9 17l-5-5",
    refresh: "M23 4v6h-6M1 20v-6h6M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.64A9 9 0 0 1 3.51 15",
    arrow: "M7 17L17 7M17 7H7M17 7v10",
    zap: "M13 2L3 14h8l-1 8 10-12h-8l1-8z"
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[n]?.includes("M") ? <path d={paths[n]} /> : null}
    </svg>
  );
};

const Bd = ({ txt, v = "default" }: { txt: string; v?: "active" | "canceled" | "paid" | "pending" | "overdue" | "default" }) => {
  const st = {
    active: { bg: "rgba(76,175,80,.1)", c: "#2e7d32", b: "1px solid rgba(76,175,80,.3)" },
    canceled: { bg: "rgba(158,158,158,.1)", c: "#424242", b: "1px solid rgba(158,158,158,.3)" },
    paid: { bg: "rgba(76,175,80,.1)", c: "#2e7d32", b: "1px solid rgba(76,175,80,.3)" },
    pending: { bg: "rgba(251,192,45,.1)", c: "#f57c00", b: "1px solid rgba(251,192,45,.3)" },
    overdue: { bg: "rgba(244,67,54,.1)", c: "#c62828", b: "1px solid rgba(244,67,54,.3)" },
    default: { bg: "#f3f4f6", c: "#374151", b: "1px solid #e5e7eb" }
  }[v];

  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: "3px 10px",
      fontSize: 10,
      fontWeight: 700,
      borderRadius: 10,
      background: st.bg,
      color: st.c,
      border: st.b,
      textTransform: "uppercase",
      letterSpacing: "0.5px"
    }}>
      {v === "paid" && <I n="check" s={11} />}
      {txt}
    </span>
  );
};

interface SubscriptionData {
  has_subscription: boolean;
  plan_tier: string;
  plan_name: string;
  billing_interval: string;
  status: string;
  current_period_end: string;
  days_until_renewal: number;
  base_price_ngn?: number;
  base_price_usd?: number;
  currency?: string;
  monthly_credits: number;
  cancel_at_period_end: boolean;
  past_due_plan_tier?: string | null;
}

interface UsageData {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  total_credits: number;
  included_credits: number;
  overage_credits: number;
  overage_cost: number;
  currency: string;
  percentage_used: number;
  period_start: string;
  period_end: string;
}

interface Invoice {
  id: string;
  invoice_number: string;
  total_ngn: number;
  currency: string;
  status: string;
  issued_at: string;
  due_date: string;
  paid_at?: string;
}

interface Payment {
  id: string;
  transaction_ref: string;
  amount_ngn?: number;
  amount_usd?: number;
  currency: string;
  status: string;
  plan_tier: string;
  billing_interval: string;
  payment_method?: string;
  created_at: string;
  completed_at?: string;
}

interface PlanOption {
  tier: string;
  name: string;
}

interface UpgradeQuote {
  current_plan: string;
  new_plan: string;
  currency: string;
  prorated_amount: number;
  unused_credit: number;
  new_price: number;
  remaining_days: number;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';
const PAID_TIERS = ["starter", "professional", "enterprise"];

export default function BillingPage() {
  const [sub, setSub] = useState<SubscriptionData | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<"invoices" | "payments">("invoices");

  const [showUpgrade, setShowUpgrade] = useState(false);
  const [upgradeTier, setUpgradeTier] = useState("");
  const [upgradeInterval, setUpgradeInterval] = useState<"monthly" | "yearly">("monthly");
  const [quote, setQuote] = useState<UpgradeQuote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [payingUpgrade, setPayingUpgrade] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subRes, usageRes, invoicesRes, paymentsRes, plansRes] = await Promise.all([
        fetch(`${BASE_URL}/api/v1/billing/subscription`, { credentials: "include" }),
        fetch(`${BASE_URL}/api/v1/billing/usage`, { credentials: "include" }),
        fetch(`${BASE_URL}/api/v1/billing/invoices?limit=10`, { credentials: "include" }),
        fetch(`${BASE_URL}/api/v1/billing/payments?limit=10`, { credentials: "include" }),
        fetch(`${BASE_URL}/api/v1/billing/plans`)
      ]);

      const [subData, usageData, invoicesData, paymentsData, plansData] = await Promise.all([
        subRes.json(),
        usageRes.json(),
        invoicesRes.json(),
        paymentsRes.json(),
        plansRes.json()
      ]);

      if (subData.success) setSub(subData.data);
      if (usageData.success) setUsage(usageData.data);
      if (invoicesData.success) setInvoices(invoicesData.data);
      if (paymentsData.success) setPayments(paymentsData.data);
      if (plansData.success) setPlans(plansData.data.map((p: any) => ({ tier: p.tier, name: p.name })));
    } catch (e) {
      console.error("Error fetching billing data:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const openUpgradeModal = () => {
    setUpgradeError(null);
    setQuote(null);
    const firstOther = PAID_TIERS.find(t => t !== sub?.plan_tier) || "starter";
    setUpgradeTier(firstOther);
    setUpgradeInterval((sub?.billing_interval as "monthly" | "yearly") || "monthly");
    setShowUpgrade(true);
  };

  const fetchQuote = async (tier: string, interval: "monthly" | "yearly") => {
    setQuoting(true);
    setUpgradeError(null);
    setQuote(null);
    try {
      const res = await fetch(`${BASE_URL}/api/v1/billing/subscription/upgrade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ new_tier: tier, new_interval: interval })
      });
      const data = await res.json();
      if (data.success) {
        setQuote(data.data);
      } else {
        setUpgradeError(data.detail || "Could not calculate upgrade cost");
      }
    } catch (e) {
      console.error("Quote error:", e);
      setUpgradeError("Could not calculate upgrade cost");
    } finally {
      setQuoting(false);
    }
  };

  useEffect(() => {
    if (showUpgrade && upgradeTier) {
      fetchQuote(upgradeTier, upgradeInterval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showUpgrade, upgradeTier, upgradeInterval]);

  const handleConfirmUpgrade = async () => {
    setPayingUpgrade(true);
    setUpgradeError(null);
    try {
      const res = await fetch(`${BASE_URL}/api/v1/billing/subscription/upgrade/initialize-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ new_tier: upgradeTier, new_interval: upgradeInterval })
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = data.data.payment_url;
      } else {
        setUpgradeError(data.detail || "Failed to initialize payment");
        setPayingUpgrade(false);
      }
    } catch (e) {
      console.error("Upgrade payment error:", e);
      setUpgradeError("An error occurred. Please try again.");
      setPayingUpgrade(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel your subscription? You'll retain access until the end of your billing period.")) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';
      const res = await fetch(`${baseUrl}/api/v1/billing/subscription/cancel`, {
        method: "POST",
        credentials: "include"
      });
      const data = await res.json();

      if (data.success) {
        alert("Subscription canceled successfully. You'll retain access until " + new Date(data.data.access_until).toLocaleDateString());
        fetchData();
      } else {
        alert("Failed to cancel subscription");
      }
    } catch (e) {
      console.error("Error canceling subscription:", e);
      alert("An error occurred");
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafafa", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 40,
            height: 40,
            border: "3px solid #f0f0f0",
            borderTop: `3px solid ${BC}`,
            borderRadius: "50%",
            margin: "0 auto 12px",
            animation: "spin 1s linear infinite"
          }}></div>
          <p style={{ color: "#999", fontSize: 13 }}>Loading billing...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", padding: "32px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {sub && !sub.has_subscription && sub.past_due_plan_tier && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: 14,
            marginBottom: 20,
            background: "rgba(220,38,38,.06)",
            border: "1px solid rgba(220,38,38,.2)",
            borderRadius: 10
          }}>
            <span style={{ color: "#dc2626" }}><I n="alert" s={18} /></span>
            <p style={{ fontSize: 13, color: "#7f1d1d", margin: 0 }}>
              Your <strong style={{ textTransform: "capitalize" }}>{sub.past_due_plan_tier}</strong> subscription's
              billing period ended and hasn't been renewed — you're currently on Free tier limits.
              {" "}
              <Link href="/dashboard/pricing" style={{ color: "#dc2626", fontWeight: 700 }}>Renew now</Link>
            </p>
          </div>
        )}

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#111", marginBottom: 4, letterSpacing: "-0.5px" }}>
              Billing & Usage
            </h1>
            <p style={{ color: "#666", fontSize: 13 }}>Manage your subscription and track API usage</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                border: "1px solid #d1d5db",
                borderRadius: 8,
                background: "#fff",
                color: "#555",
                fontSize: 13,
                fontWeight: 500,
                cursor: refreshing ? "not-allowed" : "pointer",
                opacity: refreshing ? 0.6 : 1
              }}
            >
              <span style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }}>
                <I n="refresh" s={14} />
              </span>
              Refresh
            </button>
            {sub && !sub.has_subscription && (
              <Link href="/dashboard/pricing" style={{ textDecoration: "none" }}>
                <button style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  border: "none",
                  borderRadius: 8,
                  background: BC,
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer"
                }}>
                  <I n="arrow" s={14} />
                  Upgrade
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Subscription Card */}
        {sub && (
          <div style={{
            background: "#fff",
            border: "1px solid #e8e8e8",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 20
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: `${BC}10`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: BC
                }}>
                  <I n="zap" s={22} />
                </div>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111", margin: 0, letterSpacing: "-0.3px" }}>
                    {sub.plan_name}
                  </h2>
                  <p style={{ color: "#666", margin: 0, fontSize: 12 }}>
                    {sub.billing_interval === "yearly" ? "Annual" : "Monthly"} subscription
                  </p>
                </div>
              </div>
              <Bd txt={sub.status} v={sub.status as any} />
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 20
            }}>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Price</p>
                <p style={{ fontSize: 24, fontWeight: 800, color: "#111", margin: 0, letterSpacing: "-0.5px" }}>
                  {sub.currency === "USD"
                    ? `$${sub.base_price_usd?.toLocaleString() || 0}`
                    : `₦${sub.base_price_ngn?.toLocaleString() || 0}`
                  }
                </p>
                <p style={{ fontSize: 11, color: "#999", marginTop: 2 }}>per {sub.billing_interval === "yearly" ? "year" : "month"}</p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Quota</p>
                <p style={{ fontSize: 24, fontWeight: 800, color: "#111", margin: 0, letterSpacing: "-0.5px" }}>
                  {sub.monthly_credits?.toLocaleString() || 0}
                </p>
                <p style={{ fontSize: 11, color: "#999", marginTop: 2 }}>credits/month</p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Next Renewal</p>
                <p style={{ fontSize: 15, fontWeight: 600, color: "#111", margin: 0 }}>
                  {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : "N/A"}
                </p>
                <p style={{ fontSize: 11, color: "#999", marginTop: 2 }}>in {sub.days_until_renewal || 0} days</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, justifyContent: "center" }}>
                {sub.has_subscription && (
                  <>
                    <button
                      onClick={openUpgradeModal}
                      style={{
                        width: "100%",
                        padding: "7px 14px",
                        border: "1px solid #d1d5db",
                        borderRadius: 7,
                        background: "#fff",
                        color: "#555",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer"
                      }}>
                      Change Plan
                    </button>
                    {!sub.cancel_at_period_end ? (
                      <button
                        onClick={handleCancel}
                        style={{
                          width: "100%",
                          padding: "7px 14px",
                          border: "1px solid #fca5a5",
                          borderRadius: 7,
                          background: "#fff",
                          color: "#dc2626",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer"
                        }}
                      >
                        Cancel
                      </button>
                    ) : (
                      <div style={{ fontSize: 11, color: "#dc2626", textAlign: "center", padding: "4px 0" }}>
                        Cancels on {new Date(sub.current_period_end).toLocaleDateString()}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Usage Card */}
        {usage && (
          <div style={{
            background: "#fff",
            border: "1px solid #e8e8e8",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 20
          }}>
            <div style={{ marginBottom: 18 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111", margin: 0, marginBottom: 4, letterSpacing: "-0.3px" }}>
                Current Usage
              </h3>
              <p style={{ color: "#666", fontSize: 11, margin: 0 }}>
                {new Date(usage.period_start).toLocaleDateString()} - {new Date(usage.period_end).toLocaleDateString()}
              </p>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 18,
              marginBottom: 18
            }}>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Total Credits Used</p>
                <p style={{ fontSize: 28, fontWeight: 800, color: "#111", margin: 0, letterSpacing: "-0.5px" }}>
                  {usage.total_credits.toLocaleString()}
                </p>
                <p style={{ fontSize: 11, color: "#666", marginTop: 3 }}>
                  {usage.total_requests.toLocaleString()} requests ({usage.successful_requests.toLocaleString()} success, {usage.failed_requests.toLocaleString()} failed)
                </p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Quota Used</p>
                <p style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: usage.percentage_used > 80 ? "#dc2626" : BC,
                  margin: 0,
                  letterSpacing: "-0.5px"
                }}>
                  {usage.percentage_used.toFixed(1)}%
                </p>
                <p style={{ fontSize: 11, color: "#666", marginTop: 3 }}>
                  {usage.total_credits.toLocaleString()} / {usage.included_credits.toLocaleString()} credits
                </p>
              </div>
              <div>
                <p style={{ fontSize: 11, color: "#999", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Overage Cost</p>
                <p style={{ fontSize: 28, fontWeight: 800, color: "#111", margin: 0, letterSpacing: "-0.5px" }}>
                  {usage.currency === "USD" ? "$" : "₦"}{usage.overage_cost.toLocaleString()}
                </p>
                <p style={{ fontSize: 11, color: "#666", marginTop: 3 }}>
                  {usage.overage_credits.toLocaleString()} overage credits
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ marginBottom: usage.percentage_used > 80 ? 14 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span style={{ color: "#666", fontWeight: 500 }}>Usage Progress</span>
                <span style={{ fontWeight: 700, color: usage.percentage_used > 80 ? "#dc2626" : BC }}>
                  {usage.percentage_used.toFixed(1)}%
                </span>
              </div>
              <div style={{ width: "100%", height: 10, background: "#f0f0f0", borderRadius: 5, overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${Math.min(usage.percentage_used, 100)}%`,
                  background: usage.percentage_used > 80 ? "#dc2626" : BC,
                  transition: "width .3s",
                  borderRadius: 5
                }}></div>
              </div>
            </div>

            {usage.percentage_used > 80 && (
              <div style={{
                display: "flex",
                gap: 10,
                padding: 12,
                background: "rgba(251,192,45,.06)",
                border: "1px solid rgba(251,192,45,.2)",
                borderRadius: 8
              }}>
                <span style={{ color: "#f57c00", marginTop: 1 }}>
                  <I n="alert" s={18} />
                </span>
                <div style={{ fontSize: 12 }}>
                  <p style={{ fontWeight: 600, color: "#7c2d12", marginBottom: 2, margin: 0 }}>High Usage Warning</p>
                  <p style={{ color: "#92400e", margin: 0 }}>
                    You've used {usage.percentage_used.toFixed(1)}% of your quota. Consider upgrading to avoid overage charges.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div style={{
          display: "flex",
          gap: 0,
          borderBottom: "2px solid #e8e8e8",
          marginBottom: 20
        }}>
          {(["invoices", "payments"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "10px 20px",
                border: "none",
                background: "transparent",
                fontSize: 13,
                fontWeight: 700,
                color: tab === t ? BC : "#999",
                borderBottom: `2px solid ${tab === t ? BC : "transparent"}`,
                marginBottom: -2,
                cursor: "pointer",
                transition: "all .2s",
                textTransform: "capitalize",
                letterSpacing: "-0.2px"
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "invoices" && (
          <div style={{
            background: "#fff",
            border: "1px solid #e8e8e8",
            borderRadius: 12,
            padding: 24
          }}>
            {invoices.length === 0 ? (
              <div style={{
                textAlign: "center",
                padding: "40px 0",
                color: "#999",
                fontSize: 13
              }}>
                No invoices yet
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {invoices.map(inv => (
                  <div
                    key={inv.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: 14,
                      border: "1px solid #f0f0f0",
                      borderRadius: 8,
                      transition: "all .2s"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#fafafa";
                      e.currentTarget.style.borderColor = "#e0e0e0";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.borderColor = "#f0f0f0";
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
                        <p style={{ fontWeight: 600, color: "#111", fontSize: 13, margin: 0 }}>{inv.invoice_number}</p>
                        <Bd txt={inv.status} v={inv.status as any} />
                      </div>
                      <p style={{ fontSize: 11, color: "#666", margin: 0 }}>
                        Issued: {new Date(inv.issued_at).toLocaleDateString()}
                        {inv.paid_at && ` • Paid: ${new Date(inv.paid_at).toLocaleDateString()}`}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: 16, fontWeight: 700, color: "#111", marginBottom: 3, margin: 0 }}>
                        {inv.currency === "USD" ? "$" : "₦"}{inv.total_ngn.toLocaleString()}
                      </p>
                      <Link href={`/dashboard/billing/invoice?id=${inv.id}`} style={{ textDecoration: "none" }}>
                        <button style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "4px 10px",
                          border: "none",
                          background: "transparent",
                          color: BC,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer"
                        }}>
                          <I n="download" s={12} />
                          View / Download
                        </button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "payments" && (
          <div style={{
            background: "#fff",
            border: "1px solid #e8e8e8",
            borderRadius: 12,
            padding: 24
          }}>
            {payments.length === 0 ? (
              <div style={{
                textAlign: "center",
                padding: "40px 0",
                color: "#999",
                fontSize: 13
              }}>
                No payment history available
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {payments.map(p => {
                  const amount = p.currency === "USD" ? p.amount_usd : p.amount_ngn;
                  const symbol = p.currency === "USD" ? "$" : "₦";
                  const statusVariant = p.status === "completed" ? "paid" : p.status === "failed" ? "overdue" : "pending";
                  return (
                    <div
                      key={p.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: 14,
                        border: "1px solid #f0f0f0",
                        borderRadius: 8
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
                          <p style={{ fontWeight: 600, color: "#111", fontSize: 13, margin: 0, textTransform: "capitalize" }}>
                            {p.plan_tier} Plan - {p.billing_interval}
                          </p>
                          <Bd txt={p.status} v={statusVariant as any} />
                        </div>
                        <p style={{ fontSize: 11, color: "#666", margin: 0 }}>
                          {p.transaction_ref} • {new Date(p.created_at).toLocaleDateString()}
                          {p.payment_method && ` • ${p.payment_method}`}
                        </p>
                      </div>
                      <p style={{ fontSize: 16, fontWeight: 700, color: "#111", margin: 0 }}>
                        {symbol}{(amount || 0).toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {showUpgrade && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 100, padding: 16
          }}
          onClick={() => !payingUpgrade && setShowUpgrade(false)}
        >
          <div
            style={{ background: "#fff", borderRadius: 14, padding: 28, maxWidth: 420, width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111", marginBottom: 4 }}>Change Plan</h2>
            <p style={{ fontSize: 12, color: "#666", marginBottom: 20 }}>
              Switch tiers now — you'll only be charged the prorated difference for the rest of this billing period.
            </p>

            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, color: "#999", textTransform: "uppercase", display: "block", marginBottom: 4 }}>New Plan</label>
                <select
                  value={upgradeTier}
                  onChange={(e) => setUpgradeTier(e.target.value)}
                  disabled={payingUpgrade}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}
                >
                  {PAID_TIERS.map(t => (
                    <option key={t} value={t}>
                      {plans.find(p => p.tier === t)?.name || t}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 11, color: "#999", textTransform: "uppercase", display: "block", marginBottom: 4 }}>Billing</label>
                <select
                  value={upgradeInterval}
                  onChange={(e) => setUpgradeInterval(e.target.value as "monthly" | "yearly")}
                  disabled={payingUpgrade}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            {quoting && (
              <div style={{ padding: "16px 0", textAlign: "center", color: "#999", fontSize: 13 }}>
                Calculating prorated cost...
              </div>
            )}

            {!quoting && quote && (
              <div style={{ background: "#fafafa", border: "1px solid #f0f0f0", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: "#666" }}>New plan price</span>
                  <span style={{ color: "#111" }}>{quote.currency === "USD" ? "$" : "₦"}{quote.new_price.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: "#666" }}>Unused credit ({quote.remaining_days} days left)</span>
                  <span style={{ color: "#111" }}>-{quote.currency === "USD" ? "$" : "₦"}{quote.unused_credit.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800, paddingTop: 8, borderTop: "1px solid #e8e8e8" }}>
                  <span style={{ color: "#111" }}>Charge today</span>
                  <span style={{ color: BC }}>{quote.currency === "USD" ? "$" : "₦"}{quote.prorated_amount.toLocaleString()}</span>
                </div>
              </div>
            )}

            {upgradeError && (
              <p style={{ color: "#dc2626", fontSize: 12, marginBottom: 12 }}>{upgradeError}</p>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setShowUpgrade(false)}
                disabled={payingUpgrade}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8, border: "1px solid #d1d5db",
                  background: "#fff", color: "#555", fontSize: 13, fontWeight: 600,
                  cursor: payingUpgrade ? "not-allowed" : "pointer"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUpgrade}
                disabled={payingUpgrade || quoting || !quote}
                style={{
                  flex: 1, padding: "10px", borderRadius: 8, border: "none",
                  background: BC, color: "#fff", fontSize: 13, fontWeight: 700,
                  cursor: (payingUpgrade || quoting || !quote) ? "not-allowed" : "pointer",
                  opacity: (payingUpgrade || quoting || !quote) ? 0.6 : 1
                }}
              >
                {payingUpgrade ? "Redirecting..." : "Confirm & Pay"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
