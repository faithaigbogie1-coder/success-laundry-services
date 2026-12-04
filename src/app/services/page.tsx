import type { Metadata } from "next";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHeading } from "@/components/SectionHeading";
import { getPublicServices } from "@/lib/data";
import Link from "next/link";

export const metadata: Metadata = { title: "Laundry services", description: "Explore laundry and dry cleaning services from Success Laundry Services." };

export default async function ServicesPage() {
  const services = await getPublicServices();
  return <><section className="page-hero"><div className="container"><span className="eyebrow"><i /> OUR SERVICES</span><h1>Care for the clothes you live in.</h1><p>From everyday washing to thoughtful care for special pieces, find the service that fits your laundry.</p></div></section>
    <section className="section"><div className="container"><SectionHeading eyebrow="A LITTLE CARE GOES A LONG WAY" title="Choose what feels right." body="Have more than one kind of laundry? Add several services to the same pickup request." /><div className="service-grid">{services.map((service,index)=><ServiceCard key={service.id} service={service} index={index}/>)}</div>
      <div style={{marginTop:50}} className="cta-band"><div><h2>Found what you need?</h2><p>Choose your services and let us handle the rest.</p></div><Link className="button button-blue" href="/book">Book a service</Link></div></div></section></>;
}
