import type { Metadata, Viewport } from "next";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/inter";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import CustomCursor from "@/components/CustomCursor";
import { getSiteContent } from "@/lib/site-content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.banafeemart.com";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getSiteContent()).en;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: meta.title, template: "%s | Banafee" },
    description: meta.description,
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
      title: meta.title,
      description: meta.description,
      url: SITE_URL,
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: meta.title }],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: ["/og.jpg"],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const content = await getSiteContent();
  const { contact } = content.en;
  const telephone = `+${contact.whatsapp.replace(/\D/g, "")}`;
  const address = {
    "@type": "PostalAddress",
    streetAddress: contact.address,
    addressCountry: "MY",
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
          { "@type": "Person", name: "Datuk Shakib Abu Bakar Banafee" },
        ],
        slogan: "Where Quality Meets Trust",
        email: contact.email,
        telephone,
        address,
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
        address,
        telephone,
        url: SITE_URL,
      },
    ],
  };
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider initialDictionaries={content}>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <CustomCursor />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <Effects />
        </LanguageProvider>
      </body>
    </html>
  );
}
