"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PublicService } from "@/lib/catalog";
import { formatNaira } from "@/lib/money";

export function BookingForm({ services, user, initialService }: { services: PublicService[]; user: { id: string; name: string; email: string | null; phone?: string | null } | null; initialService?: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(initialService ? [initialService] : []);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const today = (() => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`; })();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { setMessage("Please sign in or create an account before you book. Your order will be saved to your account."); return; }
    setLoading(true); setMessage("");
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ serviceIds: selected, pickupAddress: address, phone, email: user.email, pickupDate: date, pickupTime: time, notes }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "We could not place your booking. Please try again.");
      setOrderId(result.orderId);
      setMessage("Your booking request has been received. The team will confirm it soon.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  return <div className="content-grid"><form className="panel" onSubmit={submit}>
    <h2>Pickup details</h2>
    {user ? <div className="alert" style={{marginBottom:20}}>Booking for {user.name}{user.email ? ` · ${user.email}` : ""}</div> : <div className="alert" style={{marginBottom:20}}>Sign in is required to place a booking. <Link href="/login?next=%2Fbook" style={{fontWeight:700,textDecoration:"underline"}}>Sign in</Link> or <Link href="/register" style={{fontWeight:700,textDecoration:"underline"}}>create an account</Link>.</div>}
    <fieldset style={{border:0,padding:0,margin:0}}><legend style={{marginBottom:12,color:"#526b7f",fontSize:11,fontWeight:700}}>What would you like us to care for? <span aria-hidden="true">*</span></legend>
      <div className="service-checks">{services.map((service)=><label className="service-check" key={service.id}><input type="checkbox" value={service.id} checked={selected.includes(service.id)} onChange={(event)=>setSelected((old)=>event.target.checked ? [...old,service.id] : old.filter((id)=>id!==service.id))}/><span><strong>{service.name}</strong><small>{formatNaira(service.priceNaira)}</small></span></label>)}</div>
    </fieldset>
    <div className="field"><label htmlFor="pickup-address">Pickup address *</label><input id="pickup-address" autoComplete="street-address" required minLength={8} maxLength={300} value={address} onChange={(event)=>setAddress(event.target.value)} placeholder="Street, area and a helpful landmark"/></div>
    <div className="field-grid"><div className="field"><label htmlFor="phone">Phone number *</label><input id="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={24} value={phone} onChange={(event)=>setPhone(event.target.value)} placeholder="Your contact number"/></div><div className="field"><label htmlFor="pickup-date">Preferred pickup date *</label><input id="pickup-date" type="date" min={today} required value={date} onChange={(event)=>setDate(event.target.value)}/></div></div>
    <div className="field"><label htmlFor="pickup-time">Preferred pickup time *</label><select id="pickup-time" required value={time} onChange={(event)=>setTime(event.target.value)}><option value="">Choose a time</option>{Array.from({length:21},(_,i)=>{const mins=8*60+i*30;return `${String(Math.floor(mins/60)).padStart(2,"0")}:${String(mins%60).padStart(2,"0")}`}).map((slot)=><option key={slot} value={slot}>{slot}</option>)}</select><span className="field-hint">We’ll confirm your pickup window with you.</span></div>
    <div className="field"><label htmlFor="notes">Special instructions</label><textarea id="notes" maxLength={500} value={notes} onChange={(event)=>setNotes(event.target.value)} placeholder="Fabric care, gate access, or anything else we should know"/><span className="field-hint">Up to 500 characters.</span></div>
    {message && <p role={orderId ? "status" : "alert"} className={orderId ? "form-success" : "form-error"}>{message}</p>}
    {orderId ? <Link className="button button-dark button-full" href={`/track?order=${encodeURIComponent(orderId)}`}>Track order {orderId}</Link> : <button className="button button-dark button-full" disabled={loading || selected.length===0} type="submit">{loading ? "Sending your request…" : "Request a pickup"}</button>}
  </form>
  <aside><div className="info-card"><h3>A simple pickup, a little more room in your day.</h3><p>Your request is not confirmed until our team reviews it. We’ll keep your order status current here as it moves through the process.</p><Link href="/track">How order tracking works ↗</Link></div><div className="panel"><h2>What happens next?</h2><ol style={{display:"grid",gap:15,margin:0,paddingLeft:20,color:"#6e8495",fontSize:12,lineHeight:1.65}}><li>We review your pickup request.</li><li>We confirm your preferred date and time.</li><li>You can follow each update with your order ID.</li></ol></div></aside>
  </div>;
}
