"use client";

import { useState } from "react";

export function PayOrderButton({ orderId, pending = false }: { orderId: string; pending?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function pay() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/payments/initialize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) });
      const result = await response.json();
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error ?? "Could not open Paystack checkout.");
      window.location.assign(result.checkoutUrl);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not open Paystack checkout."); setBusy(false); }
  }
  return <div><button className="button button-dark" type="button" onClick={pay} disabled={busy}>{busy ? "Opening Paystack…" : pending ? "Continue payment" : "Pay with Paystack"}</button>{message&&<p role="alert" className="form-error" style={{marginBottom:0}}>{message}</p>}</div>;
}
