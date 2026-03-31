import React from 'react';
// Upewnij się, że ścieżka do pliku jest zgodna z Twoją strukturą (np. '../components/deviceType')
import useDeviceType from '../components/deviceType';

function BoardlyLogo() {
  // Wywołujemy Twojego hooka
  const deviceType = useDeviceType();

  return (
    <h1 className="fixed left-3 top-3 z-50 cursor-pointer font-Outfit text-[28px] font-semibold uppercase tracking-wide text-[#620a85] lg:top-1/2">
      {deviceType}
    </h1>
  );
}

export default BoardlyLogo;
