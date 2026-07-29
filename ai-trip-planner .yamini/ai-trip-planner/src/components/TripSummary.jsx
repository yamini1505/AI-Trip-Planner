import { useState } from 'react';
import { RotateCcw, Copy, Check, Printer } from 'lucide-react';
import { formatTripAsText } from '../utils/exportTrip';

/** Displays the destination and trip summary at the top of the results. */
export default function TripSummary({ destination, summary, onStartOver, trip }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatTripAsText(trip));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — fail silently.
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className="flex items-start justify-between gap-4 transition-all print:block">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-coral-600 dark:text-hero-accent">Destination</p>
        <h2 className="font-display text-3xl text-harbor-950 dark:text-hero-heading mt-1 transition-colors">{destination}</h2>
        <p className="mt-2 text-harbor-950/70 dark:text-site-text/70 transition-colors">{summary}</p>
      </div>
      <div className="shrink-0 flex items-center gap-4 print:hidden">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-sm font-body text-harbor-950/60 dark:text-hero-description/80 hover:text-harbor-950 dark:hover:text-site-text hover:underline transition-colors focus:outline-none"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 text-sm font-body text-harbor-950/60 dark:text-hero-description/80 hover:text-harbor-950 dark:hover:text-site-text hover:underline transition-colors focus:outline-none"
        >
          <Printer className="h-4 w-4" />
          <span>Save as PDF</span>
        </button>
        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex items-center gap-1.5 text-sm font-body text-harbor-950/60 dark:text-hero-description/80 hover:text-harbor-950 dark:hover:text-site-text hover:underline transition-colors focus:outline-none"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Start over</span>
        </button>
      </div>
    </div>
  );
}
