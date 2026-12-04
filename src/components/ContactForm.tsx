"use client";

import { useState } from "react";

export function ContactForm() {
  const [busy,setBusy]=useState(false); const [notice,setNotice]=useState(""); const [success,setSuccess]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formElement=event.currentTarget; setBusy(true);setNotice("");
    const data=Object.fromEntries(new FormData(formElement).entries());
    try { const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)}); const result=await response.json(); if(!response.ok) throw new Error(result.error??"We could not send your message."); setSuccess(true);setNotice("Your message is with our team. Thank you for getting in touch.");formElement.reset(); }
    catch(error){setSuccess(false);setNotice(error instanceof Error?error.message:"Please try again later.");} finally{setBusy(false);}
  }
  return <form className="panel" onSubmit={submit}><h2>Send us a message</h2><div className="field-grid"><div className="field"><label htmlFor="contact-name">Your name *</label><input id="contact-name" name="name" required minLength={2} maxLength={80} autoComplete="name"/></div><div className="field"><label htmlFor="contact-email">Email address *</label><input id="contact-email" name="email" type="email" required maxLength={254} autoComplete="email"/></div></div><div className="field"><label htmlFor="contact-phone">Phone number</label><input id="contact-phone" name="phone" type="tel" maxLength={24} autoComplete="tel"/></div><div className="field"><label htmlFor="contact-message">How can we help? *</label><textarea id="contact-message" name="message" required minLength={10} maxLength={2000}/></div>{notice&&<p role={success?"status":"alert"} className={success?"form-success":"form-error"}>{notice}</p>}<button className="button button-dark" disabled={busy}>{busy?"Sending…":"Send message"}</button></form>;
}
