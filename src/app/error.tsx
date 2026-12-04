"use client";

import { useEffect } from "react";

export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error(error);},[error]);return <section className="auth-wrap"><div className="auth-card"><span className="eyebrow"><i/> SOMETHING WENT WRONG</span><h1>We hit a snag.</h1><p>Your information is safe. Please try again in a moment.</p><button className="button button-dark" onClick={reset}>Try again</button></div></section>}
