import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import "./cinema.css";
import "./pages.css";
import "./nexus.css";
import "./passage.css";
import "./vertical.css";
import Navigation from "./navigation";

export const metadata: Metadata = {
  title: "ZEYNEX AI — AI, automation and custom software",
  description:
    "ZEYNEX AI builds AI assistants, connects business tools and develops custom software for teams in Sri Lanka and around the world.",
  openGraph: {
    title: "ZEYNEX AI",
    description: "Where Intelligence Meets Innovation.",
    siteName: "ZEYNEX AI",
    type: "website",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "ZEYNEX AI",
              email: "zeynexai@gmail.com",
              slogan: "Where Intelligence Meets Innovation.",
              address: { "@type": "PostalAddress", addressCountry: "LK" },
            }),
          }}
        />
        <Navigation>{children}</Navigation>
      </body>
    </html>
  );
}
