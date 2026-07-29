"use client";

import { useState, useEffect } from "react";

const BC = "#CD1B78";

const I = ({ n, s = 20 }: { n: string; s?: number }) => {
  const paths: Record<string, string> = {
    gift: "M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z",
    zap: "M13 2L3 14h8l-1 8 10-12h-8l1-8z",
    trend: "M23 6l-9.5 9.5-5-5L1 18",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    check: "M20 6L9 17l-5-5"
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[n]} />
    </svg>
  );
};

const Bd = ({ txt, v = "default" }: { txt: string; v?: "default" | "popular" | "free" | "current" }) => {
  const st = v === "popular"
    ? { bg: BC, c: "#fff", b: "none" }
    : v === "current"
    ? { bg: "#4CAF50", c: "#fff", b: "none" }
    : v === "free"
    ? { bg: "#2196F3", c: "#fff", b: "none" }
    : { bg: "rgba(194,24,91,.08)", c: BC, b: `1px solid rgba(194,24,91,.2)` };

  return (
    <span style={{
      display: "inline-block",
      padding: "3px 10px",
      fontSize: 10,
      fontWeight: 700,
      borderRadius: 10,
      background: st.bg,
      color: st.c,
      border: st.b,
      letterSpacing: "0.5px"
    }}>
      {txt}
    </span>
  );
};

interface PricingPlan {
  tier: string;
  name: string;
  description: string;
  pricing: { monthly_ngn: number; yearly_ngn: number; monthly_usd: number; yearly_usd: number; yearly_discount: string };
  quotas: { monthly_credits: number; hourly_rate_limit: number; daily_rate_limit: number; max_api_keys: number };
  overage: { rate_per_credit_ngn: number; rate_per_credit_usd: number; allowed: boolean };
  features: {
    ip_whitelisting: boolean;
    custom_rate_limits: boolean;
    webhook_notifications: boolean;
    priority_support: boolean;
    sla_guarantee: string | null;
    dedicated_infrastructure: boolean;
    custom_integrations: boolean;
    audit_logs: boolean;
    sso_enabled: boolean;
  };
}

export default function PricingPage() {
  const [bi, setBi] = useState<"monthly" | "yearly">("monthly");
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<string>("free");

  useEffect(() => {
    (async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';

        // Fetch plans
        const res = await fetch(`${baseUrl}/api/v1/billing/plans`);
        const data = await res.json();
        if (data.success) setPlans(data.data);

        // Fetch current subscription
        const subRes = await fetch(`${baseUrl}/api/v1/billing/subscription`, {
          credentials: "include"
        });
        const subData = await subRes.json();
        if (subData.success && subData.data?.plan_tier) {
          setCurrentPlan(subData.data.plan_tier);
        }
      } catch (e) {
        console.error("Error fetching plans:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fmt = (n: number) => {
    const symbol = currency === "USD" ? "$" : "₦";
    return `${symbol}${n.toLocaleString()}`;
  };

  const handleSub = async (tier: string) => {
    if (tier === "free") return;
    setSel(tier);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';
      const res = await fetch(`${baseUrl}/api/v1/billing/initialize-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ plan_tier: tier, billing_interval: bi, currency })
      });
      const data = await res.json();
      if (data.success) window.location.href = data.data.payment_url;
      else alert("Failed to initialize payment. Please try again.");
    } catch (e) {
      console.error("Payment error:", e);
      alert("An error occurred. Please try again.");
    } finally {
      setSel(null);
    }
  };

  const getIcon = (tier: string) => {
    const icons: Record<string, string> = {
      free: "gift",
      starter: "zap",
      professional: "trend",
      enterprise: "shield"
    };
    return icons[tier] || "zap";
  };

  const getFeats = (p: PricingPlan) => {
    const f = [];
    f.push(`${p.quotas.monthly_credits.toLocaleString()} credits/mo`);
    f.push(`${p.quotas.max_api_keys} API key${p.quotas.max_api_keys > 1 ? 's' : ''}`);
    if (p.features.ip_whitelisting) f.push("IP whitelisting");
    if (p.features.webhook_notifications) f.push("Webhooks");
    if (p.features.custom_rate_limits) f.push("Custom limits");
    if (p.features.priority_support) f.push("Priority support");
    if (p.features.sla_guarantee) f.push(`${p.features.sla_guarantee} SLA`);
    if (p.features.audit_logs) f.push("Audit logs");
    if (p.features.custom_integrations) f.push("Custom integrations");
    if (p.features.dedicated_infrastructure) f.push("Dedicated infra");
    if (p.features.sso_enabled) f.push("SSO");
    if (p.overage.allowed) {
      const overageRate = currency === "USD" ? p.overage.rate_per_credit_usd : p.overage.rate_per_credit_ngn;
      const symbol = currency === "USD" ? "$" : "₦";
      f.push(`${symbol}${overageRate}/credit overage`);
    }
    return f;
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
          <p style={{ color: "#999", fontSize: 13 }}>Loading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto 40px", textAlign: "center" }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: "#111", marginBottom: 12, letterSpacing: "-0.5px" }}>
          Simple, Transparent Pricing
        </h1>
        <p style={{ fontSize: 16, color: "#666", maxWidth: 600, margin: "0 auto 28px" }}>
          Choose the perfect plan for your needs. All plans include access to our full API suite.
        </p>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          {/* Billing Interval Toggle */}
          <div style={{ display: "inline-flex", alignItems: "center", padding: 3, background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,.06)", border: "1px solid #e8e8e8" }}>
            <button
              onClick={() => setBi("monthly")}
              style={{
                padding: "8px 20px",
                borderRadius: 7,
                fontSize: 13,
                fontWeight: 600,
                background: bi === "monthly" ? "#111" : "transparent",
                color: bi === "monthly" ? "#fff" : "#666",
                border: "none",
                cursor: "pointer",
                transition: "all .2s"
              }}
            >
              Monthly
            </button>
            <button
              onClick={() => setBi("yearly")}
              style={{
                position: "relative",
                padding: "8px 20px",
                borderRadius: 7,
                fontSize: 13,
                fontWeight: 600,
                background: bi === "yearly" ? "#111" : "transparent",
                color: bi === "yearly" ? "#fff" : "#666",
                border: "none",
                cursor: "pointer",
                transition: "all .2s"
              }}
            >
              Yearly
              <span style={{
                position: "absolute",
                top: -6,
                right: -6,
                padding: "2px 6px",
                fontSize: 9,
                fontWeight: 800,
                background: BC,
                color: "#fff",
                borderRadius: 8
              }}>
                -20%
              </span>
            </button>
          </div>

          {/* Currency Toggle */}
          <div style={{ display: "inline-flex", alignItems: "center", padding: 3, background: "#fff", borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,.06)", border: "1px solid #e8e8e8" }}>
            <button
              onClick={() => setCurrency("NGN")}
              style={{
                padding: "8px 20px",
                borderRadius: 7,
                fontSize: 13,
                fontWeight: 600,
                background: currency === "NGN" ? "#111" : "transparent",
                color: currency === "NGN" ? "#fff" : "#666",
                border: "none",
                cursor: "pointer",
                transition: "all .2s"
              }}
            >
              ₦ NGN
            </button>
            <button
              onClick={() => setCurrency("USD")}
              style={{
                padding: "8px 20px",
                borderRadius: 7,
                fontSize: 13,
                fontWeight: 600,
                background: currency === "USD" ? "#111" : "transparent",
                color: currency === "USD" ? "#fff" : "#666",
                border: "none",
                cursor: "pointer",
                transition: "all .2s"
              }}
            >
              $ USD
            </button>
          </div>
        </div>
      </div>

      <div style={{
        maxWidth: 1200,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 20,
        paddingTop: 20
      }}>
        {plans.map((p) => {
          const isCurrent = p.tier === currentPlan;
          const isPop = p.tier === "professional" && !isCurrent;
          const isFree = p.tier === "free" && !isCurrent;
          const price = currency === "USD"
            ? (bi === "yearly" ? p.pricing.yearly_usd : p.pricing.monthly_usd)
            : (bi === "yearly" ? p.pricing.yearly_ngn : p.pricing.monthly_ngn);

          return (
            <div
              key={p.tier}
              style={{
                position: "relative",
                background: "#fff",
                border: `2px solid ${isCurrent ? "#4CAF50" : isPop ? BC : isFree ? "#2196F3" : "#e8e8e8"}`,
                borderRadius: 14,
                padding: "24px 20px",
                transition: "all .3s",
                boxShadow: isCurrent ? "0 8px 24px rgba(76,175,80,.2)" : isPop ? `0 8px 24px ${BC}20` : isFree ? "0 8px 24px rgba(33,150,243,.15)" : "0 2px 8px rgba(0,0,0,.04)",
                overflow: "visible"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = isCurrent ? "0 12px 32px rgba(76,175,80,.3)" : isPop ? `0 12px 32px ${BC}30` : isFree ? "0 12px 32px rgba(33,150,243,.25)" : "0 8px 24px rgba(0,0,0,.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = isCurrent ? "0 8px 24px rgba(76,175,80,.2)" : isPop ? `0 8px 24px ${BC}20` : isFree ? "0 8px 24px rgba(33,150,243,.15)" : "0 2px 8px rgba(0,0,0,.04)";
              }}
            >
              {isCurrent && (
                <div style={{
                  position: "absolute",
                  top: -12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 10
                }}>
                  <Bd txt="CURRENT PLAN" v="current" />
                </div>
              )}
              {isPop && (
                <div style={{
                  position: "absolute",
                  top: -12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 10
                }}>
                  <Bd txt="MOST POPULAR" v="popular" />
                </div>
              )}
              {isFree && (
                <div style={{
                  position: "absolute",
                  top: -12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 10
                }}>
                  <Bd txt="FREE TIER" v="free" />
                </div>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: isFree ? "rgba(76,175,80,.1)" : `${BC}10`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isFree ? "#2e7d32" : BC
                }}>
                  <I n={getIcon(p.tier)} s={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: "#111", margin: 0, letterSpacing: "-0.3px" }}>
                    {p.name}
                  </h3>
                  <p style={{ color: "#999", margin: 0, fontSize: 11 }}>{p.description}</p>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span style={{ fontSize: isFree ? 28 : 32, fontWeight: 800, color: "#111", letterSpacing: "-1px" }}>
                    {isFree ? "Free" : fmt(bi === "yearly" ? price / 12 : price)}
                  </span>
                  {!isFree && <span style={{ color: "#999", fontSize: 12 }}>/mo</span>}
                </div>
                {bi === "yearly" && !isFree && (
                  <p style={{ fontSize: 11, color: "#999", marginTop: 2 }}>
                    {fmt(price)} billed annually
                  </p>
                )}
              </div>

              <button
                onClick={() => handleSub(p.tier)}
                disabled={sel === p.tier || isFree}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  background: isFree ? "#f5f5f5" : (isPop ? BC : "#111"),
                  color: isFree ? "#999" : "#fff",
                  border: "none",
                  cursor: isFree ? "default" : (sel === p.tier ? "not-allowed" : "pointer"),
                  opacity: sel === p.tier ? 0.6 : 1,
                  transition: "all .2s",
                  marginBottom: 20
                }}
                onMouseEnter={(e) => {
                  if (sel !== p.tier && !isFree) {
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow = `0 4px 12px ${isPop ? BC+'40' : '#00000020'}`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {isFree ? "Current Plan" : (sel === p.tier ? "Processing..." : "Get Started")}
              </button>

              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {getFeats(p).map((feat, i) => (
                  <li key={i} style={{ display: "flex", alignItems: "flex-start", marginBottom: 8, fontSize: 12 }}>
                    <span style={{ color: isFree ? "#4CAF50" : BC, marginRight: 8, marginTop: 1, flexShrink: 0 }}>
                      <I n="check" s={14} />
                    </span>
                    <span style={{ color: "#555", lineHeight: "16px" }}>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div style={{ maxWidth: 800, margin: "48px auto 0", textAlign: "center" }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: "#111", marginBottom: 24, letterSpacing: "-0.3px" }}>
          Frequently Asked Questions
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
          {[
            {
              q: "What happens if I exceed my monthly quota?",
              a: "On paid plans, you'll be charged our overage rate for additional requests. Free tier accounts have a hard limit with no overage."
            },
            {
              q: "Can I change plans anytime?",
              a: "Yes! You can upgrade or downgrade your plan at any time. Upgrades are prorated, downgrades take effect at the end of your billing cycle."
            },
            {
              q: "What payment methods do you accept?",
              a: "We accept all major debit/credit cards, bank transfers, and USSD payments through Squad."
            }
          ].map((faq, i) => (
            <div key={i} style={{
              background: "#fff",
              border: "1px solid #e8e8e8",
              borderRadius: 10,
              padding: "16px 20px"
            }}>
              <h4 style={{ fontWeight: 600, color: "#111", marginBottom: 6, fontSize: 13 }}>{faq.q}</h4>
              <p style={{ color: "#666", fontSize: 12, margin: 0, lineHeight: "18px" }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
