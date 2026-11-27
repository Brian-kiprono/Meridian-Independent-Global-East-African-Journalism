import React from 'react';
import { useApp } from '../context/AppContext';

export function StandardsPage() {
  const { navigate } = useApp();
  return (
    <div className="mx-auto max-w-[780px] px-4 py-10 sm:px-6 sm:py-14">
      <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
        Transparency &amp; Architecture
      </span>
      <h1 className="mt-2 font-serif-editorial text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
        Editorial Standards, Sources &amp; Demonstration Disclosure
      </h1>
      <div className="mt-6 space-y-5 font-serif-editorial text-lg leading-relaxed text-[#171D27] dark:text-[#F2EFE9]">
        <p>
          Meridian is built on strict separation between verified news reporting, signed opinion
          commentary, illustrative demonstration datasets, and accredited external wire feeds.
        </p>
        <h2 className="pt-2 font-serif-editorial text-2xl font-bold">
          1. Demonstration Content vs. Live External Wires
        </h2>
        <p>
          Every built-in editorial article, chart, and live briefing in this environment is clearly
          marked as a Demonstration Edition or Illustrative Dataset. Where outbound network access
          is enabled, the Global Wire Feed fetches public RSS feeds from accredited external sources
          with direct source attribution and outbound links.
        </p>
        <h2 className="pt-2 font-serif-editorial text-2xl font-bold">
          2. Data Visualization Rigor
        </h2>
        <p>
          Every chart and interactive map states its exact measurement unit, date, explanatory
          context, and source. Illustrative models are labeled explicitly so demonstration numbers are
          never mistaken for official government or agency filings.
        </p>
        <h2 className="pt-2 font-serif-editorial text-2xl font-bold">
          3. Production Editorial Backend Notes
        </h2>
        <p>
          This application currently persists editorial articles, reader accounts, bookmarks, and
          role assignments to a server-side Express JSON store using scrypt password hashing and
          signed Bearer session tokens. For high-traffic production deployment, connect the store
          interface to PostgreSQL or Firestore and configure an environment-managed session secret.
        </p>
      </div>
      <div className="mt-8">
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className="px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
        >
          Back to Front Page
        </button>
      </div>
    </div>
  );
}
