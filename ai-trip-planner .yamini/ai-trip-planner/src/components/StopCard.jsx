import { useState } from 'react';
import { GripVertical } from 'lucide-react';

/**
 * A single stop within a day. Supports:
 * - Mark as visited (checkbox)
 * - Add/edit a personal note (toggleable textarea)
 * - Remove stop
 * - Drag-and-drop reordering (native HTML5 DnD, orchestrated by the parent DayCard)
 *
 * Drag state (`isDragging` / `isDragOver`) is passed down from DayCard,
 * which owns the reorder logic across all stops in a day.
 */
export default function StopCard({
  stop,
  onToggleVisited,
  onRemove,
  onUpdateNote,
  dragHandlers,
  isDragging,
  isDragOver,
}) {
  const [showNote, setShowNote] = useState(Boolean(stop.note));

  return (
    <li
      draggable
      onDragStart={dragHandlers.onDragStart}
      onDragEnter={dragHandlers.onDragEnter}
      onDragOver={dragHandlers.onDragOver}
      onDrop={dragHandlers.onDrop}
      onDragEnd={dragHandlers.onDragEnd}
      className={`rounded-xl border p-3 transition-all card-custom ${
        isDragOver ? 'drag-over' : ''
      } ${isDragging ? 'drag-ghost' : ''}`}
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-1 cursor-grab select-none text-description-custom active:cursor-grabbing hover:text-coral-500 dark:hover:text-hero-accent transition-colors"
          title="Drag to reorder"
          aria-hidden="true"
        >
          <GripVertical className="h-5 w-5" />
        </span>

        <input
          type="checkbox"
          checked={stop.visited}
          onChange={onToggleVisited}
          aria-label={`Mark "${stop.name}" as visited`}
          className="mt-1.5 h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-coral-600 focus:ring-coral-500 accent-visited dark:accent-visited"
        />

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p
              className={`font-display text-base transition-colors ${
                stop.visited ? 'opacity-40 line-through' : 'text-title-custom'
              }`}
            >
              {stop.name}
            </p>
            <span className="font-mono text-xs text-coral-600 dark:text-hero-accent shrink-0">{stop.time}</span>
          </div>
          <p className={`mt-1 text-sm transition-colors ${stop.visited ? 'opacity-45' : 'text-description-custom'}`}>
            {stop.description}
          </p>

          {showNote && (
            <textarea
              value={stop.note}
              onChange={(e) => onUpdateNote(e.target.value)}
              placeholder="Add a personal note…"
              rows={2}
              className="mt-2 w-full rounded-lg border input-custom px-3 py-2 text-sm
                         placeholder:text-harbor-950/30 dark:placeholder:text-site-text/30
                         focus-visible:ring-2 focus-visible:ring-coral-500 transition-all"
            />
          )}

          <div className="mt-2 flex gap-3 text-xs">
            <button
              type="button"
              onClick={() => setShowNote((v) => !v)}
              className="text-description-custom hover:text-harbor-950 dark:hover:text-site-text underline decoration-dotted transition-colors"
            >
              {showNote ? 'Hide note' : stop.note ? 'Edit note' : 'Add note'}
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="text-coral-600 dark:text-hero-accent hover:text-coral-500 dark:hover:text-hero-accent/80 underline decoration-dotted transition-colors"
            >
              Remove stop
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
