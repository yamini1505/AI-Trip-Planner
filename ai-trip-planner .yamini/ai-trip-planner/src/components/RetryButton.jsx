/** Standalone retry button, styled to match the theme. */
export default function RetryButton({ onClick, label = 'Try again' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-hero-buttonBg text-hero-buttonText px-5 py-2 font-body text-sm font-semibold
                 transition-all hover:bg-hero-buttonHover active:scale-[0.98]"
    >
      {label}
    </button>
  );
}
