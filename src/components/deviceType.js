import { useState, useEffect } from 'react';

export default function useDeviceType() {
  const getDeviceType = () => {
    const width = window.innerWidth;

    // ZADANIE SPECJALNE: Sprawdzamy, czy urządzenie obsługuje prawdziwy hover (myszkę)
    const canHover = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;

    if (width < 640) return 'mobile';

    // Jeśli szerokość jest typowa dla tabletu (< 1024)
    // LUB jeśli jest szeroka, ale NIE ma myszki (np. wielki iPad Pro),
    // uznajemy to za tablet (urządzenie dotykowe).
    if (width < 1024 || !canHover) return 'tablet';

    return 'desktop';
  };

  const [deviceType, setDeviceType] = useState(getDeviceType());

  useEffect(() => {
    let timeoutId;

    const handleResize = () => {
      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        setDeviceType(getDeviceType());
      }, 150);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  return deviceType;
}
