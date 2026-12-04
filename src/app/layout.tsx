import type { Metadata } from "next";
import { auth } from "@/auth";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL ?? "http://localhost:3000"),
  title: { default: "Success Laundry Services | Fresh clothes, stress free living", template: "%s | Success Laundry Services" },
  description: "Laundry and dry cleaning made easier. Explore services, schedule a pickup, and track your order with Success Laundry Services.",
  openGraph: { title: "Success Laundry Services", description: "Fresh clothes, stress free living.", type: "website" },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a><SiteHeader role={session?.user?.role} /><main id="main">{children}</main><SiteFooter /></body></html>;
}
