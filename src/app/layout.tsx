import type { Metadata, Viewport } from "next";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/inter";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import CustomCursor from "@/components/CustomCursor";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.banafeemart.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Banafee — Where Quality Meets Trust | Halal Food & Retail Group",
    template: "%s | Banafee",
  },
  description:
    "Banafee is a Malaysian halal food & retail group — Banafee Xpress fast-casual dining and Banafee Mart curated halal grocery. A family heritage since 1970, growing towards 100 outlets across Asia Pacific.",
  keywords: [
    "Banafee",
    "Banafee Xpress",
    "Banafee Mart",
    "halal food Malaysia",
    "halal restaurant Kuala Lumpur",
    "halal grocery",
    "halal franchise Malaysia",
    "Malaysian food franchise",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Banafee",
    title: "Banafee — Where Quality Meets Trust",
    description:
      "Malaysian halal food & retail group. Banafee Xpress fast-casual dining and Banafee Mart curated halal grocery — a family heritage since 1970.",
    url: SITE_URL,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Banafee — Where Quality Meets Trust" }],
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Banafee — Where Quality Meets Trust",
    description:
      "Malaysian halal food & retail group — Banafee Xpress & Banafee Mart. Family heritage since 1970.",
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Banafee",
      legalName: "Banafee Enterprise Sdn. Bhd.",
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo-express.png`,
      foundingDate: "1970",
      founder: [
        { "@type": "Person", name: "Sheikh Abu Bakar bin Ahmad Banafee" },
        { "@type": "Person", name: "Shakib Abu Bakar Banafee" },
      ],
      slogan: "Where Quality Meets Trust",
      email: "admin@banafeemart.com",
      telephone: "+60177171177",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Lot 108, Jalan Ampang",
        postalCode: "50450",
        addressLocality: "Kuala Lumpur",
        addressCountry: "MY",
      },
      brand: [
        { "@type": "Brand", name: "Banafee Xpress" },
        { "@type": "Brand", name: "Banafee Mart" },
      ],
    },
    {
      "@type": "Restaurant",
      name: "Banafee Xpress",
      servesCuisine: "Malaysian, Halal",
      parentOrganization: { "@id": `${SITE_URL}/#org` },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Lot 108, Jalan Ampang",
        postalCode: "50450",
        addressLocality: "Kuala Lumpur",
        addressCountry: "MY",
      },
      telephone: "+60177171177",
      url: SITE_URL,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <CustomCursor />
          <Navbar />
          <main>{children}</main>
          <Footer />
          <Effects />
        </LanguageProvider>
      </body>
    </html>
  );
}
