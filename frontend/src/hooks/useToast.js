import { useState, useCallback } from 'react';

/**
 * Hook réutilisable pour gérer les toasts.
 * Élimine la duplication de state + setter dans chaque page.
 *
 * Usage:
 *   const { toast, showToast, hideToast } = useToast();
 *   showToast('Message !', 'success');
 *   {toast && <Toast {...toast} onClose={hideToast} />}
 */
const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    setToast({ message, type, duration });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return { toast, showToast, hideToast };
};

export default useToast;
