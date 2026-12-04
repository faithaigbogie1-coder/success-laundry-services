"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

type HeaderRole = "ADMIN" | "STAFF" | "CUSTOMER";

const links = [
  ["Services", "/services"], ["About", "/about"], ["Pricing", "/pricing"], ["Track order", "/track"],
] as const;

export function SiteHeader({ role }: { role?: HeaderRole }) {
  const [open, setOpen] = useState(false);
  const dashboardHref = role === "ADMIN" ? "/admin" : role === "STAFF" ? "/staff" : "/account";
  const dashboardLabel = role === "ADMIN" ? "Admin dashboard" : role === "STAFF" ? "Staff dashboard" : "My account";
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="Success Laundry Services home" onClick={() => setOpen(false)}>
          <span className="brand-mark">S<span>.</span></span>
          <span className="brand-name">SUCCESS <small>LAUNDRY SERVICES</small></span>
        </Link>
        <nav className={`desktop-nav ${open ? "mobile-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link href="/contact" onClick={() => setOpen(false)}>Contact</Link>
          {role && <Link className="mobile-book" href={dashboardHref} onClick={() => setOpen(false)}>{dashboardLabel}</Link>}
          <Link className="mobile-book" href="/book" onClick={() => setOpen(false)}>Book a pickup <ArrowUpRight size={15} /></Link>
        </nav>
        <div className="header-actions">
          <Link href={role ? dashboardHref : "/login"} className="signin-link">{role ? dashboardLabel : "Sign in"}</Link>
          <Link href="/book" className="button button-dark header-book">Book a pickup <ArrowUpRight size={15} /></Link>
        </div>
        <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const phone = process.env.NEXT_PUBLIC_BUSINESS_PHONE;
  const email = process.env.NEXT_PUBLIC_BUSINESS_EMAIL;
  const address = process.env.NEXT_PUBLIC_BUSINESS_ADDRESS;
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <Link href="/" className="brand brand-light"><span className="brand-mark">S<span>.</span></span><span className="brand-name">SUCCESS <small>LAUNDRY SERVICES</small></span></Link>
          <p>Care for your clothes, time back for your day.</p>
        </div>
        <div><h3>Explore</h3><Link href="/services">Our services</Link><Link href="/pricing">Pricing</Link><Link href="/track">Track an order</Link></div>
        <div><h3>Company</h3><Link href="/about">About us</Link><Link href="/contact">Contact</Link><Link href="/login">Customer account</Link></div>
        <div><h3>Get in touch</h3>{phone ? <a href={`tel:${phone}`}>{phone}</a> : <span>Phone details coming soon</span>}{email ? <a href={`mailto:${email}`}>{email}</a> : <span>Email details coming soon</span>}{address && <span>{address}</span>}</div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Success Laundry Services</span><span>Made with care for your everyday.</span></div>
    </footer>
  );
}
