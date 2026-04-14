// src/hooks/useToast.js
import { useState, useCallback } from 'react';

/**
 * useToast — returns { toast, showToast, dismissToast }
 *
 * showToast(msg, type)
 *   type: 'success' | 'error' | 'info' | 'warning'
 */
export function useToast() {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return { toast, showToast, dismissToast };
}
