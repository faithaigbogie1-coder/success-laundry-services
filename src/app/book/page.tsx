import type { Metadata } from "next";
import { auth } from "@/auth";
import { BookingForm } from "@/components/BookingForm";
import { getPublicServices } from "@/lib/data";

export const metadata: Metadata = { title: "Book a pickup", description: "Schedule a laundry pickup with Success Laundry Services." };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [{ service }, session, services] = await Promise.all([searchParams, auth(), getPublicServices()]);
  const user = session?.user ? { id: session.user.id, name: session.user.name ?? "Customer", email: session.user.email ?? "", phone: null } : null;
  return <><section className="page-hero"><div className="container"><span className="eyebrow"><i /> BOOK A PICKUP</span><h1>Let’s make laundry easier.</h1><p>Choose your services, share a pickup time, and we’ll take it from there.</p></div></section><section className="content-section"><div className="container"><BookingForm services={services} user={user} initialService={service}/></div></section></>;
}
