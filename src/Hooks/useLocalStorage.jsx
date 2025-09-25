import { useState, useEffect } from "react";

/**
 * Simple localStorage hook that keeps state in sync.
 * - key: storage key
 * - initialValue: fallback
 */
export default function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (err) {
      console.warn("useLocalStorage: unable to save", err);
    }
  }, [key, state]);

  return [state, setState];
}
