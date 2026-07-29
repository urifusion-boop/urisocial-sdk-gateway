"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const BC = "#CD1B78";

const I = ({ n, s = 20 }: { n: string; s?: number }) => {
  const paths: Record<string, string> = {
    back: "M19 12H5M12 19l-7-7 7-7",
    printer: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[n]} />
    </svg>
  );
};

interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface InvoiceDetail {
  id: string;
  invoice_number: string;
  period_start: string;
  period_end: string;
  line_items: LineItem[];
  subscription_charge_ngn: number;
  overage_charge_ngn: number;
  discount_ngn: number;
  tax_ngn: number;
  total_ngn: number;
  currency: string;
  status: string;
  issued_at: string | null;
  paid_at: string | null;
  due_date: string | null;
}

export default function InvoiceDetailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const invoiceId = searchParams.get("id");
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!invoiceId) {
      setError("No invoice specified");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';
        const res = await fetch(`${baseUrl}/api/v1/billing/invoices/${invoiceId}`, {
          credentials: "include"
        });
        const data = await res.json();
        if (data.success) {
          setInvoice(data.data);
        } else {
          setError("Invoice not found");
        }
      } catch (e) {
        console.error("Error fetching invoice:", e);
        setError("Failed to load invoice");
      } finally {
        setLoading(false);
      }
    })();
  }, [invoiceId]);

  const symbol = invoice?.currency === "USD" ? "$" : "₦";
  const fmt = (n: number) => `${symbol}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafafa", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#999", fontSize: 13 }}>Loading invoice...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafafa", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#c62828", fontSize: 14, marginBottom: 12 }}>{error || "Invoice not found"}</p>
          <button onClick={() => router.push("/dashboard/billing")} style={{
            padding: "8px 16px", border: "none", borderRadius: 8, background: BC, color: "#fff",
            fontSize: 13, fontWeight: 600, cursor: "pointer"
          }}>
            Back to Billing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fafafa", padding: "32px 20px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <button
            onClick={() => router.push("/dashboard/billing")}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              border: "1px solid #d1d5db", borderRadius: 8, background: "#fff", color: "#555",
              fontSize: 13, fontWeight: 500, cursor: "pointer"
            }}
          >
            <I n="back" s={14} /> Back
          </button>
          <button
            onClick={() => window.print()}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              border: "none", borderRadius: 8, background: BC, color: "#fff",
              fontSize: 13, fontWeight: 600, cursor: "pointer"
            }}
          >
            <I n="printer" s={14} /> Print / Save as PDF
          </button>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 12, padding: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111", margin: 0 }}>Invoice</h1>
              <p style={{ color: "#666", fontSize: 13, margin: "4px 0 0" }}>{invoice.invoice_number}</p>
            </div>
            <span style={{
              padding: "4px 12px", fontSize: 11, fontWeight: 700, borderRadius: 10,
              textTransform: "uppercase", letterSpacing: "0.5px",
              background: invoice.status === "paid" ? "rgba(76,175,80,.1)" : "rgba(251,192,45,.1)",
              color: invoice.status === "paid" ? "#2e7d32" : "#f57c00"
            }}>
              {invoice.status}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32, fontSize: 13 }}>
            <div>
              <p style={{ color: "#999", margin: 0, fontSize: 11, textTransform: "uppercase" }}>Billing Period</p>
              <p style={{ color: "#111", margin: "2px 0 0" }}>
                {new Date(invoice.period_start).toLocaleDateString()} - {new Date(invoice.period_end).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p style={{ color: "#999", margin: 0, fontSize: 11, textTransform: "uppercase" }}>Issued</p>
              <p style={{ color: "#111", margin: "2px 0 0" }}>
                {invoice.issued_at ? new Date(invoice.issued_at).toLocaleDateString() : "-"}
              </p>
            </div>
            {invoice.due_date && (
              <div>
                <p style={{ color: "#999", margin: 0, fontSize: 11, textTransform: "uppercase" }}>Due Date</p>
                <p style={{ color: "#111", margin: "2px 0 0" }}>{new Date(invoice.due_date).toLocaleDateString()}</p>
              </div>
            )}
            {invoice.paid_at && (
              <div>
                <p style={{ color: "#999", margin: 0, fontSize: 11, textTransform: "uppercase" }}>Paid</p>
                <p style={{ color: "#111", margin: "2px 0 0" }}>{new Date(invoice.paid_at).toLocaleDateString()}</p>
              </div>
            )}
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 24 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e8e8e8" }}>
                <th style={{ textAlign: "left", padding: "8px 0", fontSize: 11, color: "#999", textTransform: "uppercase" }}>Description</th>
                <th style={{ textAlign: "right", padding: "8px 0", fontSize: 11, color: "#999", textTransform: "uppercase" }}>Qty</th>
                <th style={{ textAlign: "right", padding: "8px 0", fontSize: 11, color: "#999", textTransform: "uppercase" }}>Unit Price</th>
                <th style={{ textAlign: "right", padding: "8px 0", fontSize: 11, color: "#999", textTransform: "uppercase" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.line_items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "16px 0", color: "#999", fontSize: 13, textAlign: "center" }}>
                    No line items
                  </td>
                </tr>
              ) : (
                invoice.line_items.map((item, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}>
                    <td style={{ padding: "10px 0", fontSize: 13, color: "#111" }}>{item.description}</td>
                    <td style={{ padding: "10px 0", fontSize: 13, color: "#555", textAlign: "right" }}>{item.quantity.toLocaleString()}</td>
                    <td style={{ padding: "10px 0", fontSize: 13, color: "#555", textAlign: "right" }}>{fmt(item.unit_price)}</td>
                    <td style={{ padding: "10px 0", fontSize: 13, color: "#111", fontWeight: 600, textAlign: "right" }}>{fmt(item.total)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: 220 }}>
              {invoice.discount_ngn > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: "#666" }}>Discount</span>
                  <span style={{ color: "#111" }}>-{fmt(invoice.discount_ngn)}</span>
                </div>
              )}
              {invoice.tax_ngn > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ color: "#666" }}>Tax</span>
                  <span style={{ color: "#111" }}>{fmt(invoice.tax_ngn)}</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, paddingTop: 8, borderTop: "2px solid #e8e8e8" }}>
                <span style={{ color: "#111" }}>Total</span>
                <span style={{ color: BC }}>{fmt(invoice.total_ngn)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>
    </div>
  );
}
