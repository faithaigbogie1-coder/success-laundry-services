import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, Sparkles, WashingMachine } from "lucide-react";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHeading } from "@/components/SectionHeading";
import { getApprovedReviews, getPublicServices } from "@/lib/data";

export default async function HomePage() {
  const [servicesResult, reviews] = await Promise.all([getPublicServices(), getApprovedReviews()]);
  const services = servicesResult.slice(0, 4);
  return <>
    <section className="hero">
      <div className="hero-photo" role="img" aria-label="Fresh laundry folded and ready to wear" />
      <div className="hero-inner"><div className="hero-copy">
        <span className="eyebrow"><i /> LAUNDRY, MADE LIGHTER</span>
        <h1>Fresh clothes,<br /><em>more room</em> for life.</h1>
        <p>Thoughtful laundry care, right when you need it. Book a pickup, let us do the washing, and get your day back.</p>
        <div className="hero-actions"><Link className="button button-dark" href="/book">Book a laundry pickup <ArrowUpRight size={16} /></Link><Link className="button button-outline" href="/services">Explore our services</Link></div>
        <div className="hero-note"><div className="avatar-stack" aria-hidden="true"><span>S</span><span>L</span><span>C</span></div><div><strong>Care in every cycle</strong><small>For the clothes you live in.</small></div></div>
      </div></div>
      <div className="hero-spark"><span className="spark-icon"><Sparkles size={17} /></span><span><strong>A little less laundry</strong><small>A lot more time for you</small></span></div>
    </section>
    <div className="trust-strip"><div className="trust-inner"><div className="trust-intro">Your routine, made easier</div><div className="trust-item"><BadgeCheck size={17} /> Careful fabric handling</div><div className="trust-item"><Clock3 size={17} /> Pickups that fit your day</div><div className="trust-item"><WashingMachine size={17} /> Reliable from wash to fold</div></div></div>
    <section className="section"><div className="container">
      <SectionHeading eyebrow="THE CARE YOU NEED" title="Good care for every kind of day." body="From your everyday essentials to the pieces that need a little extra attention, we make laundry feel simple again." />
      <div className="service-grid">{services.map((service,index)=><ServiceCard key={service.id} service={service} index={index} />)}</div>
      <div className="section-action"><Link className="button button-outline" href="/services">See all services <ArrowRight size={15} /></Link></div>
    </div></section>
    <section className="section section-soft"><div className="container story-grid">
      <div className="story-visual"><div className="story-image" role="img" aria-label="Clean, folded clothes prepared for pickup" /><div className="story-sticker"><strong>Handled with care.</strong><span>Everyday laundry deserves thoughtful attention.</span></div></div>
      <div className="story-copy"><SectionHeading eyebrow="A BETTER KIND OF ROUTINE" title="More than clean clothes." body="Your time is valuable. Success Laundry Services takes one task off your list with considered care, clear communication, and a pickup process that feels easy." />
        <ul className="check-list"><li><BadgeCheck size={17} /> Careful cleaning for everyday and delicate items</li><li><BadgeCheck size={17} /> Book your pickup in a few simple steps</li><li><BadgeCheck size={17} /> Follow your order through each laundry stage</li></ul>
        <Link className="button button-dark" href="/about">Meet Success Laundry <ArrowUpRight size={15} /></Link>
      </div>
    </div></section>
    <section className="section"><div className="container"><SectionHeading eyebrow="SIMPLE FROM THE START" title="Laundry, without the extra steps." body="A clear process from the moment you book to the moment your laundry comes back fresh." align="center" />
      <div className="steps-grid"><article className="step-card"><h3>Choose</h3><p>Pick the services that fit your laundry and your week.</p></article><article className="step-card"><h3>Schedule</h3><p>Tell us where and when to collect your items.</p></article><article className="step-card"><h3>We care</h3><p>Our team cleans and prepares your laundry with care.</p></article><article className="step-card"><h3>Track</h3><p>Check your order status as it moves through each stage.</p></article></div>
    </div></section>
    <section className="section section-soft"><div className="container"><div className="track-banner"><div><span className="eyebrow"><i /> EVERY STEP, CLEAR</span><h2>Your laundry’s journey, at a glance.</h2><p>Enter your order number to see the latest status. Updates reflect your real order, with no pretend live maps or delivery estimates.</p><Link className="button button-dark" href="/track">Track an order <ArrowUpRight size={15} /></Link></div>
      <div className="track-illustration"><div className="track-illustration-head"><strong>Order progress</strong><span>Updated by your laundry team</span></div><div className="mini-stages"><div className="mini-stage complete"><i /><span>Confirmed</span></div><div className="mini-line"/><div className="mini-stage"><i /><span>In care</span></div><div className="mini-line"/><div className="mini-stage"><i /><span>Ready</span></div><div className="mini-line"/><div className="mini-stage"><i /><span>Delivered</span></div></div></div>
    </div></div></section>
    <section className="section"><div className="container"><SectionHeading eyebrow="A FEW THINGS TO KNOW" title="Questions, answered." align="center" /><div className="faq-list">
      <details className="faq-item"><summary>How do I book a laundry pickup?</summary><p>Choose your services, add your pickup address and preferred time, then submit your request. Sign in to see your order history and track progress.</p></details>
      <details className="faq-item"><summary>How do I know what my laundry will cost?</summary><p>Prices are set by the laundry administrator and will appear here when configured. If a service has no listed price yet, contact us for a quote before confirming.</p></details>
      <details className="faq-item"><summary>Can I follow my order after pickup?</summary><p>Yes. Use the order ID from your booking confirmation on the tracking page. The team updates the order status as your laundry moves through the process.</p></details>
      <details className="faq-item"><summary>Can I request special care?</summary><p>Add your care instructions when you book so the team can review them with your order.</p></details>
    </div></div></section>
    <section className="container"><div className="cta-band"><div><h2>Ready to make laundry lighter?</h2><p>Choose a service and schedule a pickup that works for you.</p></div><Link href="/book" className="button button-blue">Schedule a pickup <ArrowUpRight size={15} /></Link></div></section>
    <div className="container" style={{paddingTop:70}}><SectionHeading eyebrow="REAL EXPERIENCES, SHARED WITH PERMISSION" title="A note from our customers." body="Reviews appear here only after the customer agrees to public display and the laundry team approves them." align="center" />{reviews.length?<div className="service-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))"}}>{reviews.map(review=><article className="review-card" key={review.id}><div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</div><p>“{review.content}”</p><span>Success Laundry customer</span></article>)}</div>:<div className="empty-state"><strong>Your story could be next.</strong>After your first completed order, you can share your experience for the community.</div>}</div>
  </>;
}
