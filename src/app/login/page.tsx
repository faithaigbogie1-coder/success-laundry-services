import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata:Metadata={title:"Sign in"};
export default async function LoginPage({searchParams}:{searchParams:Promise<{next?:string}>}){const {next}=await searchParams;return <section className="auth-wrap"><div className="auth-card"><Link href="/" className="brand"><span className="brand-mark">S<span>.</span></span><span className="brand-name">SUCCESS <small>LAUNDRY SERVICES</small></span></Link><h1>Welcome back.</h1><p>Sign in to see your bookings and follow your laundry orders.</p><AuthForm mode="login" next={next}/><p className="auth-switch" style={{marginTop:18}}>Staff and admin accounts use this sign in form. After signing in, you’ll open the dashboard for your role.</p></div></section>}
