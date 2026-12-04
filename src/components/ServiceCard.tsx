import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { PublicService } from "@/lib/catalog";
import { formatNaira } from "@/lib/data";

export function ServiceCard({ service, index = 0 }: { service: PublicService; index?: number }) {
  const numbers = ["01", "02", "03", "04", "05", "06", "07", "08"];
  return (
    <article className="service-card" style={{ animationDelay: `${index * 70}ms` }}>
      <div className="service-card-photo" aria-hidden="true" />
      <div className="service-card-top"><span className="service-number">{numbers[index % numbers.length]}</span><span className="service-icon"><Check size={16} /></span></div>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <div className="service-card-bottom"><span>{formatNaira(service.priceNaira)}{service.priceNaira !== null && <small> / {service.priceUnit}</small>}</span><Link href={`/book?service=${encodeURIComponent(service.id)}`} aria-label={`Book ${service.name}`}><ArrowUpRight size={18} /></Link></div>
    </article>
  );
}
