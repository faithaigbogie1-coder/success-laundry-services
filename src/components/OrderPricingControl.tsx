"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatNaira } from "@/lib/money";
import { quantityNeedsWholeNumber } from "@/lib/pricing";

export type PricingItem = { id: string; serviceName: string; priceNaira: number | null; priceUnit: string | null; quantity: number | null; lineTotalNaira: number | null };

export function OrderPricingControl({ orderId, items, totalNaira, paymentStatus }: { orderId: string; items: PricingItem[]; totalNaira: number | null; paymentStatus: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const locked = paymentStatus === "PENDING" || paymentStatus === "PAID" || paymentStatus === "REVIEW_REQUIRED";
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const quantities = items.map(item => ({ bookingServiceId: item.id, quantity: Number(form.get(item.id)) }));
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(orderId)}/pricing`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: quantities }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save measured quantities.");
      setMessage(`Calculated total: ${formatNaira(result.totalNaira)}`); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save measured quantities."); }
    finally { setBusy(false); }
  }
  return <form className="panel" onSubmit={save} style={{marginTop:12}}>
    <strong style={{color:"#102b46",fontSize:12}}>Measured quantities and total</strong>
    <div style={{display:"grid",gap:9,marginTop:12}}>{items.map(item=>{const unit=item.priceUnit??"per order";return <label key={item.id} style={{display:"grid",gridTemplateColumns:"minmax(130px,1fr) minmax(105px,150px) auto",alignItems:"center",gap:10,color:"#526b7f",fontSize:11}}><span>{item.serviceName}<small style={{display:"block",marginTop:3,color:"#8193a0"}}>{item.priceNaira===null?"Price needed":`${formatNaira(item.priceNaira)} / ${unit}`}</small></span><input className="small-select" aria-label={`${item.serviceName} measured quantity`} name={item.id} type="number" min="0.001" max="10000" step={quantityNeedsWholeNumber(unit)?"1":"0.001"} required disabled={locked||busy} defaultValue={item.quantity??(quantityNeedsWholeNumber(unit)?"1":"")}/><span>{unit.replace(/^per\s+/i,"")}</span></label>})}</div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginTop:15,flexWrap:"wrap"}}><span style={{fontSize:12,color:"#526b7f"}}>Current total <strong style={{color:"#102b46"}}>{totalNaira===null?"Not calculated":formatNaira(totalNaira)}</strong></span><button className="button button-outline" type="submit" disabled={locked||busy}>{busy?"Saving…":"Calculate and save"}</button></div>
    {locked&&<p className="field-hint" style={{marginBottom:0}}>Quantities are locked while a checkout is pending or after payment.</p>}
    {message&&<p className="field-hint" role="status" style={{marginBottom:0}}>{message}</p>}
  </form>;
}
