import { useState, useEffect } from "react";

export default function useDeviceType() {
  const getDeviceType = () => {
    const width = window.innerWidth;

    if (width < 640) return "mobile";
    if (width < 1024) return "tablet";
    return "desktop";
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

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  return deviceType;
}