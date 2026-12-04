export function SectionHeading({ eyebrow, title, body, align = "left" }: { eyebrow: string; title: string; body?: string; align?: "left" | "center" }) {
  return <div className={`section-heading ${align === "center" ? "center" : ""}`}><span className="eyebrow"><i />{eyebrow}</span><h2>{title}</h2>{body && <p>{body}</p>}</div>;
}
