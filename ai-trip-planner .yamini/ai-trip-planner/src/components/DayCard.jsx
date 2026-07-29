import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import StopCard from './StopCard';

/**
 * Renders one day of the itinerary. Owns:
 * - Expand/collapse of the stop list
 * - "Remove day" action
 * - Drag-and-drop reorder of stops within this day (native HTML5 DnD;
 *   no external library needed for a single-list, same-container reorder)
 *
 * All actual data mutations (remove/reorder/toggle/note) are delegated
 * up to App via callback props, keeping this component focused on
 * presentation + local UI state (expanded, drag indices).
 */
export default function DayCard({
  day,
  onRemoveDay,
  onRemoveStop,
  onToggleVisited,
  onUpdateNote,
  onReorderStops,
}) {
  const [expanded, setExpanded] = useState(true);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const visitedCount = day.stops.filter((s) => s.visited).length;

  const handleDrop = (dropIndex) => {
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      onReorderStops(draggedIndex, dropIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="rounded-2xl border card-custom shadow-card overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-harbor-900/5 dark:border-glass-border">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex flex-1 items-center gap-3 text-left focus:outline-none"
        >
          <ChevronRight
            className={`h-5 w-5 text-description-custom transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
            aria-hidden="true"
          />
          <div>
            <p className="font-mono text-xs uppercase tracking-wide text-coral-600 dark:text-hero-accent">
              Day {day.day}
            </p>
            <h3 className="font-display text-lg text-title-custom">{day.title}</h3>
          </div>
        </button>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono text-description-custom">
            {visitedCount}/{day.stops.length} visited
          </span>
          <button
            type="button"
            onClick={onRemoveDay}
            className="text-xs text-coral-600 dark:text-hero-accent hover:text-coral-500 dark:hover:text-hero-accent/80 underline decoration-dotted transition-colors font-semibold"
          >
            Remove day
          </button>
        </div>
      </div>

      {expanded && (
        <ul className="flex flex-col gap-2 px-5 py-5 bg-sand-50/30 dark:bg-black/10">
          {day.stops.map((stop, index) => (
            <StopCard
              key={stop.id}
              stop={stop}
              isDragging={draggedIndex === index}
              isDragOver={dragOverIndex === index && draggedIndex !== null && draggedIndex !== index}
              onToggleVisited={() => onToggleVisited(stop.id)}
              onRemove={() => onRemoveStop(stop.id)}
              onUpdateNote={(note) => onUpdateNote(stop.id, note)}
              dragHandlers={{
                onDragStart: () => setDraggedIndex(index),
                onDragEnter: () => setDragOverIndex(index),
                onDragOver: (e) => e.preventDefault(), // required to allow dropping
                onDrop: () => handleDrop(index),
                onDragEnd: () => {
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                },
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
