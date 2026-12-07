'use client';

import { useState } from 'react';
import type { ActionResult } from '../lib/types';

/** Runs a server function for a form, tracking whether it is in progress and what went wrong. */
export function useSave() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Resolves to true when the data was saved. */
  const save = async (action: () => Promise<ActionResult>): Promise<boolean> => {
    setSaving(true);
    setError(null);
    try {
      const result = await action();
      if (!result.ok) {
        setError(result.message);
      }
      return result.ok;
    } catch {
      setError('Could not save. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { saving, error, save, clearError: () => setError(null) };
}
