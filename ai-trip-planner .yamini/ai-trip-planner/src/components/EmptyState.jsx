import { Map } from 'lucide-react';

/** Shown before the user has generated a trip yet. */
export default function EmptyState() {
  return (
    <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed card-custom px-6 py-14 text-center animate-fade-in">
      <Map className="h-12 w-12 text-coral-500" aria-hidden="true" />
      <h2 className="font-display text-xl text-title-custom">Describe your dream trip to begin.</h2>
      <p className="max-w-sm text-sm text-description-custom">
        Tell us where you want to go, for how long, and what you're into — we'll turn it into a
        day-by-day itinerary you can customize.
      </p>
    </div>
  );
}
