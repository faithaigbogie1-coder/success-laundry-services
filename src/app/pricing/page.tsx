import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/SectionHeading";
import { getPublicServices } from "@/lib/data";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Pricing", description: "View current service prices from Success Laundry Services." };

export default async function PricingPage() {
  const services = await getPublicServices();
  return <><section className="page-hero"><div className="container"><span className="eyebrow"><i /> CLEAR, CURRENT PRICES</span><h1>Know what to expect.</h1><p>Service prices are maintained by the laundry team and shown here when they are available. No surprise estimates.</p></div></section>
    <section className="section"><div className="container"><SectionHeading eyebrow="OUR PRICING" title="A price for every kind of care." body="Prices may vary by item condition and special handling. The team will confirm your final total before processing." />
      <div className="price-table">{services.map((service)=><div key={service.id}>{service.name}<small style={{display:"block",marginTop:5,color:"#8c9da9",fontSize:10}}>{service.priceUnit}</small></div>).flatMap((nameNode,index)=>[nameNode,<div key={`price-${services[index].id}`}>{formatNaira(services[index].priceNaira)}</div>])}</div>
      <p style={{maxWidth:640,marginTop:22,color:"#8799a5",fontSize:11,lineHeight:1.7}}>A price marked “Price on request” has not been configured yet. You can contact us for a current quote or book and add a note asking for confirmation before work begins.</p>
      <div style={{marginTop:25}}><Link href="/contact" className="button button-outline">Ask about a price</Link></div></div></section></>;
}
