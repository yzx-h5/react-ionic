const loadMapScript = (key: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.getElementById('amap-script')) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'amap-script';
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${key}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load AMap script.'));
    document.body.appendChild(script);
  });
};

export default loadMapScript;
