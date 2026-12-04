import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata:Metadata={title:"Create an account"};
export default function RegisterPage(){return <section className="auth-wrap"><div className="auth-card"><Link href="/" className="brand"><span className="brand-mark">S<span>.</span></span><span className="brand-name">SUCCESS <small>LAUNDRY SERVICES</small></span></Link><h1>Your laundry, together.</h1><p>Create an account to book pickups and keep your order history in one place.</p><AuthForm mode="register"/></div></section>}
