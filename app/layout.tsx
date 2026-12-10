import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alldoses.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "AllDoses: compare GLP-1 and TRT prices from licensed UK pharmacies", template: "%s | AllDoses" },
  description: "Independent price comparison for Mounjaro, Wegovy, the Wegovy pill, Foundayo and TRT. Price per dose, per mg and for the full course, from registered UK pharmacies only.",
  openGraph: { siteName: "AllDoses", type: "website", locale: "en_GB" },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/uk" className="logo" aria-label="AllDoses home">
              <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="24" height="24" rx="7" fill="#1537a8" /><rect x="7" y="15" width="4" height="6" rx="1" fill="#fff" /><rect x="12" y="11" width="4" height="10" rx="1" fill="#fff" /><rect x="17" y="7" width="4" height="14" rx="1" fill="#ff5a36" /></svg>
              <span>All<b>Doses</b></span>
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/uk/mounjaro-price">Mounjaro</Link>
              <Link href="/uk/wegovy-price">Wegovy</Link>
              <Link href="/uk/wegovy-pill-price">Pills</Link>
              <Link href="/uk/trt-price">TRT</Link>
              <Link href="/uk/course-cost">Course cost</Link>
              <Link href="/uk/deals">Deals</Link>
              <Link href="/uk/pharmacies">Pharmacies</Link>
              <Link href="/news">News</Link>
            </nav>
            <Link href="/uk" className="flag" aria-label="Country: United Kingdom">UK £</Link>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div>
              <div className="logo" style={{ color: "#fff", marginBottom: 10 }}><span>All<b style={{ color: "#8fb0ff" }}>Doses</b></span></div>
              <p>Independent price comparison for licensed weight-loss and hormone treatments. We list registered UK pharmacies and clinics only.</p>
            </div>
            <div>
              <h4>Compare</h4>
              <Link href="/uk/mounjaro-price">Mounjaro prices</Link>
              <Link href="/uk/wegovy-price">Wegovy prices</Link>
              <Link href="/uk/wegovy-pill-price">Wegovy pill prices</Link>
              <Link href="/uk/foundayo-price">Foundayo prices</Link>
              <Link href="/uk/trt-price">TRT prices</Link>
            </div>
            <div>
              <h4>Tools</h4>
              <Link href="/uk/course-cost">Course cost calculator</Link>
              <Link href="/uk/deals">First-order deals</Link>
              <Link href="/uk/pharmacies">Pharmacy checker</Link>
              <Link href="/news">News and guides</Link>
            </div>
            <div>
              <h4>AllDoses</h4>
              <Link href="/methodology">How we check prices</Link>
              <Link href="/disclosure">How we make money</Link>
              <Link href="/for-pharmacies">For pharmacies</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </div>
            <div className="legal">
              AllDoses gives price information only. It is not medical advice and we don&apos;t sell or prescribe medicines. These are prescription-only medicines: a UK prescriber must decide whether a treatment is right for you. Prices change often; always check the final price with the provider. Some links may earn us a commission, which never changes the order of prices.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
