import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/TrackForm";

export const metadata:Metadata={title:"Track your laundry",description:"See the current status of your Success Laundry Services order."};
export default function TrackPage(){return <><section className="page-hero"><div className="container"><span className="eyebrow"><i/> ORDER TRACKING</span><h1>A little more certainty.</h1><p>Enter your order ID to see the status last recorded by our laundry team.</p></div></section><section className="content-section"><div className="container"><Suspense fallback={<div className="empty-state">Loading order tracking…</div>}><TrackForm/></Suspense></div></section></>}
