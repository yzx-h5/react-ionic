import { useEffect, useState } from 'react';
import loadMapScript from '@/utils/loadMapScript';

const useAMap = (key: string): boolean => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadMapScript(key)
      .then(() => setLoaded(true))
      .catch((error) => {
        console.error('Failed to load AMap script:', error);
        setLoaded(false);
      });
  }, [key]);

  return loaded;
};

export default useAMap;
