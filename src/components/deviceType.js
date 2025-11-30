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
    const handleResize = () => {
      setDeviceType(getDeviceType());
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return deviceType;
}