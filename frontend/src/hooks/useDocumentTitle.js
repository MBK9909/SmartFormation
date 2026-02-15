import { useEffect, useRef } from 'react';

/**
 * Hook pour le titre de la page (document.title).
 * Se restaure automatiquement au démontage.
 *
 * Usage:
 *   useDocumentTitle('Mon Dashboard — SmartFormation');
 */
const useDocumentTitle = (title) => {
  const previousTitle = useRef(document.title);

  useEffect(() => {
    document.title = title;
    return () => {
      document.title = previousTitle.current;
    };
  }, [title]);
};

export default useDocumentTitle;
