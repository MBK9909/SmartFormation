import { useState, useCallback } from 'react';

/**
 * Hook générique pour les appels API avec gestion d'état.
 *
 * Usage:
 *   const { data, loading, error, execute } = useApi(analyticsService.getMyStats);
 *   useEffect(() => { execute(); }, [execute]);
 */
const useApi = (apiFunction) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      const message = err.response?.data?.error?.message || err.message || 'Une erreur est survenue';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
};

export default useApi;
