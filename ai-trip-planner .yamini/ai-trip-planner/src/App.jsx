import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import TripInput from './components/TripInput';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import EmptyState from './components/EmptyState';
import ProgressBar from './components/ProgressBar';
import TripSummary from './components/TripSummary';
import DayCard from './components/DayCard';
import { useTripPlanner, STATUS } from './hooks/useTripPlanner';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const { status, trip, setTrip, error, generate, reset } = useTripPlanner();
  // Kept so the ErrorMessage's "Try again" button can resubmit the same description.
  const [lastInput, setLastInput] = useState('');

  const handleGenerate = (text) => {
    setLastInput(text);
    generate(text);
  };

  const handleRetry = () => {
    if (lastInput.trim()) generate(lastInput);
  };

  // --- Trip mutation handlers -------------------------------------------
  // All mutations go through setTrip with immutable updates so React's
  // change detection and the drag-drop UI stay in sync.

  const removeDay = (dayId) => {
    setTrip((prev) => ({ ...prev, days: prev.days.filter((d) => d.id !== dayId) }));
  };

  const removeStop = (dayId, stopId) => {
    setTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === dayId ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d
      ),
    }));
  };

  const toggleVisited = (dayId, stopId) => {
    setTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              stops: d.stops.map((s) => (s.id === stopId ? { ...s, visited: !s.visited } : s)),
            }
          : d
      ),
    }));
  };

  const updateNote = (dayId, stopId, note) => {
    setTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === dayId
          ? { ...d, stops: d.stops.map((s) => (s.id === stopId ? { ...s, note } : s)) }
          : d
      ),
    }));
  };

  const reorderStops = (dayId, fromIndex, toIndex) => {
    setTrip((prev) => ({
      ...prev,
      days: prev.days.map((d) => {
        if (d.id !== dayId) return d;
        const stops = [...d.stops];
        const [moved] = stops.splice(fromIndex, 1);
        stops.splice(toIndex, 0, moved);
        return { ...d, stops };
      }),
    }));
  };

  const totalStops = trip ? trip.days.reduce((acc, d) => acc + d.stops.length, 0) : 0;
  const visitedStops = trip
    ? trip.days.reduce((acc, d) => acc + d.stops.filter((s) => s.visited).length, 0)
    : 0;

  return (
    <div className="min-h-screen bg-sand-50 dark:bg-site-bg text-harbor-950 dark:text-site-text flex flex-col transition-colors">
      <div className="print:hidden">
        <Navbar darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
      </div>

      <main className="mx-auto max-w-4xl w-full px-4 py-8 sm:px-6 flex-1">
        <div className="print:hidden">
          <TripInput onGenerate={handleGenerate} isLoading={status === STATUS.LOADING} />
        </div>

        {status === STATUS.IDLE && <EmptyState />}

        {status === STATUS.LOADING && (
          <div
            role="status"
            aria-live="polite"
            className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-harbor-900/10 dark:border-glass-border bg-white/60 dark:bg-glass-bg px-6 py-14 text-center animate-fade-in"
          >
            <LoadingSpinner size="lg" className="text-coral-500" />
            <p className="font-display text-lg text-harbor-950">Generating your itinerary...</p>
            <p className="max-w-sm text-sm text-harbor-950/60">
              This can take up to 30 seconds for longer or more detailed trips.
            </p>
          </div>
        )}

        {status === STATUS.ERROR && <ErrorMessage message={error} onRetry={handleRetry} />}

        {status === STATUS.SUCCESS && trip && (
          <div className="mt-10 flex flex-col gap-6">
            <TripSummary destination={trip.destination} summary={trip.summary} onStartOver={reset} trip={trip} />

            <ProgressBar visitedCount={visitedStops} totalCount={totalStops} />

            {trip.days.length === 0 ? (
              <p className="text-center text-sm text-harbor-950/60 py-8">
                All days removed. Click "Start over" to generate a new trip.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {trip.days.map((day) => (
                  <DayCard
                    key={day.id}
                    day={day}
                    onRemoveDay={() => removeDay(day.id)}
                    onRemoveStop={(stopId) => removeStop(day.id, stopId)}
                    onToggleVisited={(stopId) => toggleVisited(day.id, stopId)}
                    onUpdateNote={(stopId, note) => updateNote(day.id, stopId, note)}
                    onReorderStops={(fromIndex, toIndex) => reorderStops(day.id, fromIndex, toIndex)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
