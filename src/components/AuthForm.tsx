"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function AuthForm({ mode, next = "/account" }: { mode:"login"|"register"; next?:string }) {
  const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setError("");const form=Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      if(mode==="register") {const response=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const result=await response.json();if(!response.ok)throw new Error(result.error??"Could not create your account.");}
      const result=await signIn("credentials",{email:String(form.email),password:String(form.password),redirect:false});
      if(result?.error)throw new Error(mode==="register"?"Your account was created, but sign in did not complete. Please sign in below.":"Email or password is incorrect.");
      router.push(next.startsWith("/")&&!next.startsWith("//")?next:"/account");router.refresh();
    } catch(caught){setError(caught instanceof Error?caught.message:"Something went wrong. Please try again.");}finally{setBusy(false);}
  }
  return <form onSubmit={submit}>
    {mode==="register"&&<div className="field"><label htmlFor="name">Full name *</label><input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name"/></div>}
    <div className="field"><label htmlFor="email">Email address *</label><input id="email" name="email" type="email" required autoComplete="email"/></div>
    {mode==="register"&&<div className="field"><label htmlFor="phone">Phone number *</label><input id="phone" name="phone" type="tel" required minLength={7} maxLength={24} autoComplete="tel"/></div>}
    <div className="field"><label htmlFor="password">Password *</label><input id="password" name="password" type="password" required minLength={mode==="register"?10:1} maxLength={72} autoComplete={mode==="register"?"new-password":"current-password"}/>{mode==="register"&&<span className="field-hint">Use at least 10 characters.</span>}</div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <button className="button button-dark button-full" disabled={busy}>{busy?(mode==="register"?"Creating your account…":"Signing in…"):(mode==="register"?"Create customer account":"Sign in")} <ArrowUpRight size={15}/></button>
    <div className="auth-switch">{mode==="login"?<>New to Success Laundry? <Link href="/register">Create an account</Link></>:<>Already have an account? <Link href="/login">Sign in</Link></>}</div>
  </form>;
}
