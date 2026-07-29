import { useCallback, useEffect, useRef, useState } from 'react';
import { generateTrip } from '../services/aiService';
import { parseAIResponse } from '../utils/parseAIResponse';
import { normalizeTrip } from '../utils/normalizeTrip';

/** Explicit state machine covering every required UI state. */
export const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

/**
 * Encapsulates the full "generate itinerary" flow: call the AI service,
 * parse/validate the JSON, normalize it into an editable Trip, and
 * expose everything as state.
 *
 * Race-condition safety: every call gets an incrementing request ID and
 * its own AbortController. Starting a new request aborts the previous
 * one AND any in-flight result is discarded if a newer request has
 * since started — belt-and-suspenders against stale responses.
 */
const STORAGE_KEY = 'savedTrip';

/** Loads a previously saved trip from localStorage, if present and valid. */
function loadSavedTrip() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // corrupted/old-shape data — ignore and start fresh
  }
}

export function useTripPlanner() {
  const savedTrip = loadSavedTrip();
  const [status, setStatus] = useState(savedTrip ? STATUS.SUCCESS : STATUS.IDLE);
  const [trip, setTrip] = useState(savedTrip);
  const [error, setError] = useState(null);

  const latestRequestId = useRef(0);
  const abortControllerRef = useRef(null);

  const generate = useCallback(async (userInput) => {
    const trimmed = userInput.trim();
    if (!trimmed) {
      setStatus(STATUS.ERROR);
      setError('Describe your trip before generating an itinerary.');
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = latestRequestId.current + 1;
    latestRequestId.current = requestId;

    setStatus(STATUS.LOADING);
    setError(null);

    try {
      const rawText = await generateTrip(trimmed, controller.signal);

      if (requestId !== latestRequestId.current) return; // superseded, drop silently

      const validated = parseAIResponse(rawText);

      if (requestId !== latestRequestId.current) return;

      const normalized = normalizeTrip(validated);
      setTrip(normalized);
      setStatus(STATUS.SUCCESS);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch {
        // Storage full or unavailable (e.g. private browsing) — non-fatal.
      }
    } catch (err) {
      if (err.name === 'AbortError') return; // superseded request, ignore
      if (requestId !== latestRequestId.current) return; // stale, ignore

      setError(err.message || 'Something went wrong while generating your itinerary.');
      setStatus(STATUS.ERROR);
    }
  }, []);

  const reset = useCallback(() => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setStatus(STATUS.IDLE);
    setTrip(null);
    setError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Keep localStorage in sync with in-place edits (reordering, removing
  // stops/days) made via setTrip elsewhere in the app.
  useEffect(() => {
    if (status !== STATUS.SUCCESS || !trip) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
    } catch {
      // ignore
    }
  }, [trip, status]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  return { status, trip, setTrip, error, generate, reset };
}
