import { Compass, Sun, Moon } from 'lucide-react';

/** Top navigation bar / branding header with theme toggle. */
export default function Navbar({ darkMode, onToggleDarkMode }) {
  return (
    <header className="border-b header-custom backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="h-6 w-6 text-coral-500" />
          <span className="font-display text-lg font-semibold text-title-custom">AI Trip Planner</span>
        </div>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-full border border-toggle-border bg-toggle-bg text-toggle-icon hover:bg-black/5 dark:hover:bg-white/5 transition-colors focus-visible:ring-2 focus-visible:ring-coral-500"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun className="h-5 w-5 text-toggle-icon" /> : <Moon className="h-5 w-5 text-toggle-icon" />}
        </button>
      </div>
    </header>
  );
}
