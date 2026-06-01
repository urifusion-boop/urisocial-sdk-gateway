"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const BC = "#CD1B78"; // Brand color

// Icon component
const I = ({ n, s = 40 }: { n: string; s?: number }) => {
  const paths: Record<string, string> = {
    loader: "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18M6 6l12 12"
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[n]} />
    </svg>
  );
};

export default function PaymentCallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<"verifying" | "success" | "failed">("verifying");
  const [message, setMessage] = useState("Verifying your payment...");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const transactionRef = searchParams.get("transaction_ref") || searchParams.get("reference");

    if (!transactionRef) {
      setStatus("failed");
      setMessage("No transaction reference provided");
      return;
    }

    verifyPayment(transactionRef);
  }, [searchParams]);

  const verifyPayment = async (transactionRef: string) => {
    const maxAttempts = 10;
    let currentAttempt = 0;

    const verify = async () => {
      currentAttempt++;
      setAttempts(currentAttempt);

      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';
        const res = await fetch(`${baseUrl}/api/v1/billing/verify-payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ transaction_ref: transactionRef })
        });

        const data = await res.json();

        if (data.success && data.verified) {
          setStatus("success");
          setMessage("Payment successful! Redirecting to billing dashboard...");
          setTimeout(() => router.push("/dashboard/billing"), 2000);
          return;
        }

        if (currentAttempt < maxAttempts) {
          setMessage(`Verifying payment... (Attempt ${currentAttempt}/${maxAttempts})`);
          setTimeout(verify, 2000);
        } else {
          setStatus("failed");
          setMessage("Payment verification timed out. Please check your billing page or contact support.");
        }
      } catch (e) {
        console.error("Verification error:", e);

        if (currentAttempt < maxAttempts) {
          setTimeout(verify, 2000);
        } else {
          setStatus("failed");
          setMessage("Failed to verify payment. Please check your billing page.");
        }
      }
    };

    verify();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 16
    }}>
      <div style={{ maxWidth: 480, width: "100%", textAlign: "center" }}>
        {/* Status Icon */}
        <div style={{ marginBottom: 24 }}>
          {status === "verifying" && (
            <div style={{
              width: 80,
              height: 80,
              margin: "0 auto",
              borderRadius: "50%",
              background: "#f3f4f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span style={{ color: BC, animation: "spin 1s linear infinite" }}>
                <I n="loader" s={40} />
              </span>
            </div>
          )}
          {status === "success" && (
            <div style={{
              width: 80,
              height: 80,
              margin: "0 auto",
              borderRadius: "50%",
              background: "rgba(76,175,80,.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "bounce 1s ease-in-out"
            }}>
              <span style={{ color: "#2e7d32" }}>
                <I n="check" s={40} />
              </span>
            </div>
          )}
          {status === "failed" && (
            <div style={{
              width: 80,
              height: 80,
              margin: "0 auto",
              borderRadius: "50%",
              background: "rgba(244,67,54,.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <span style={{ color: "#c62828" }}>
                <I n="x" s={40} />
              </span>
            </div>
          )}
        </div>

        {/* Message */}
        <h1 style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#111827",
          marginBottom: 12
        }}>
          {status === "verifying" && "Verifying Payment"}
          {status === "success" && "Payment Successful!"}
          {status === "failed" && "Verification Failed"}
        </h1>

        <p style={{ color: "#6b7280", marginBottom: 24, fontSize: 15 }}>{message}</p>

        {/* Progress */}
        {status === "verifying" && (
          <div style={{
            width: "100%",
            height: 8,
            background: "#e5e7eb",
            borderRadius: 4,
            overflow: "hidden",
            marginBottom: 16
          }}>
            <div style={{
              height: "100%",
              width: `${(attempts / 10) * 100}%`,
              background: BC,
              transition: "width .5s"
            }}></div>
          </div>
        )}

        {/* Actions */}
        {status === "success" && (
          <button
            onClick={() => router.push("/dashboard/billing")}
            style={{
              padding: "12px 24px",
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              background: BC,
              color: "#fff",
              border: "none",
              cursor: "pointer",
              transition: "transform .2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
          >
            Go to Billing Dashboard
          </button>
        )}

        {status === "failed" && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            alignItems: "center"
          }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "12px 24px",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 600,
                background: "transparent",
                color: BC,
                border: `2px solid ${BC}`,
                cursor: "pointer",
                transition: "all .2s",
                width: "100%",
                maxWidth: 240
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = BC;
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = BC;
              }}
            >
              Try Again
            </button>
            <button
              onClick={() => router.push("/dashboard/billing")}
              style={{
                padding: "12px 24px",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 600,
                background: BC,
                color: "#fff",
                border: "none",
                cursor: "pointer",
                transition: "transform .2s",
                width: "100%",
                maxWidth: 240
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              View Billing
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
            animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
          }
          50% {
            transform: translateY(-25%);
            animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
          }
        }
      `}</style>
    </div>
  );
}
