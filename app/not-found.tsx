import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page unavailable — ZEYNEX AI",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="lostPage dark">
      <div className="wrap">
        <a className="logo" href="/" aria-label="ZEYNEX AI home">
          <img width="360" height="120" src="/brand.svg" alt="ZEYNEX AI" />
        </a>
        <div>
          <div className="tag">Error 404</div>
          <h1>
            We couldn’t find
            <br />
            <em>that page.</em>
          </h1>
          <p>
            The link may have changed. You can explore our services or tell us
            what you were looking for.
          </p>
          <div className="actions">
            <a className="button" href="/services/">
              Explore services
            </a>
            <a className="caseLink" href="/contact/">
              Contact ZEYNEX AI
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
