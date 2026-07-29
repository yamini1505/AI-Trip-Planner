import { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';
import { Sparkles } from 'lucide-react';

const MAX_CHARS = 2000;
const EXAMPLES = [
  'Plan a 5-day budget trip to Goa with beaches and adventure activities.',
  'Weekend trip to Kerala backwaters.',
  'Family trip to Japan for 7 days, moderate budget.',
];

/**
 * Free-form textarea + Generate button. Controlled locally; the parent
 * receives the submitted text via onGenerate so it can also drive retry.
 */
export default function TripInput({ onGenerate, isLoading }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate(text);
  };

  const charCount = text.length;
  const overLimit = charCount > MAX_CHARS;

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="trip-input" className="block font-display text-lg text-title-custom mb-2">
        Describe your dream trip
      </label>
      <textarea
        id="trip-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Plan a 7-day Europe trip covering Paris and Rome, mid-range budget, love art and food."
        rows={5}
        maxLength={MAX_CHARS + 200}
        disabled={isLoading}
        className="w-full resize-y rounded-2xl border input-custom px-4 py-3
                   text-base leading-relaxed shadow-card focus-visible:ring-2 focus-visible:ring-coral-500
                   disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        aria-describedby="char-count"
      />
      <div className="mt-1 flex items-center justify-between text-sm font-mono text-description-custom">
        <span id="char-count" className={overLimit ? 'text-coral-600' : ''}>
          {charCount} / {MAX_CHARS} characters
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setText(ex)}
            disabled={isLoading}
            className="rounded-full border pill-custom px-3 py-1 text-xs disabled:opacity-50"
          >
            {ex.length > 42 ? `${ex.slice(0, 42)}…` : ex}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={isLoading || overLimit || text.trim().length === 0}
        className="mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2
                   rounded-full btn-primary px-6 py-3 font-body font-semibold
                   shadow-card active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <LoadingSpinner size="sm" />
            Generating…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Trip
          </>
        )}
      </button>
    </form>
  );
}
