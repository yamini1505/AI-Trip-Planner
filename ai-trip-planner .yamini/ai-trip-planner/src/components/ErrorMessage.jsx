import { AlertTriangle } from 'lucide-react';
import RetryButton from './RetryButton';

/**
 * Renders any failure state: invalid JSON, wrong schema, empty response,
 * API failure, network error, timeout, or rate limit. The exact copy is
 * decided upstream (aiService / parseAIResponse) — this component just
 * displays whatever safe message it's given. It never renders raw AI
 * output.
 */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-coral-500/30 bg-coral-500/5 dark:bg-coral-500/10 px-6 py-10 text-center animate-fade-in transition-all"
    >
      <AlertTriangle className="h-10 w-10 text-coral-500" aria-hidden="true" />
      <h2 className="font-display text-xl text-title-custom">Something went wrong</h2>
      <p className="max-w-md text-sm text-description-custom">{message}</p>
      <RetryButton onClick={onRetry} />
    </div>
  );
}
