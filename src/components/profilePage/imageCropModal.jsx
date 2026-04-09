import React, { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';

function ImageCropModal({ imageSrc, onClose, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  useEffect(() => {
    // Jeśli modal jest otwarty (mamy obrazek)
    if (imageSrc) {
      // Zablokuj scrollowanie
      document.body.style.overflow = 'hidden';
    }

    // Funkcja "sprzątająca" (cleanup) - odpala się przy zamykaniu modala
    return () => {
      // Przywróć domyślne zachowanie
      document.body.style.overflow = 'unset';
    };
  }, [imageSrc]);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = () => {
    if (!croppedAreaPixels) return;
    onConfirm(imageSrc, croppedAreaPixels);
  };

  if (!imageSrc) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      {/* ZMIANA 1: max-h-[calc(100dvh-2rem)] gwarantuje, że modal nigdy nie wyjdzie poza fizyczny ekran (uwzględniając 16px paddingu z parenta) */}
      <div className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-[500px] flex-col overflow-hidden rounded-[32px] bg-white shadow-2xl">
        {/* ZMIANA 2: shrink-0 chroni nagłówek przed "zgnieceniem" przez Flexboxa */}
        <div className="shrink-0 p-4 text-center sm:p-6 sm:pb-4">
          <h2 className="font-Outfit text-xl font-bold sm:text-2xl">
            Crop your picture
          </h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Pinch or scroll to zoom, drag to move
          </p>
        </div>

        {/* ZMIANA 3: Zamiast sztywnego h-[50vh], dajemy flex-1 i min-h-[200px]. 
            Dzięki temu cropper wypełni całą wolną przestrzeń między nagłówkiem a stopką. */}
        <div className="relative min-h-[200px] w-full flex-1 touch-none overscroll-none bg-white">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        {/* ZMIANA 4: shrink-0 dla stopki, by elementy kontrolne zawsze były w 100% widoczne */}
        <div className="flex shrink-0 flex-col gap-3 p-4 sm:gap-4 sm:p-6">
          <input
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby="Zoom"
            onChange={(e) => setZoom(Number(e.target.value))}
            className="mx-auto w-full max-w-[300px] border-none bg-transparent accent-[#620a85] outline-none [-webkit-tap-highlight-color:transparent] focus:outline-none focus:ring-0"
          />

          <div className="flex justify-between gap-3 pt-1 sm:gap-4 sm:pt-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-full bg-[#f1f1f1] px-4 py-2.5 font-bold transition-colors hover:bg-[#e2e2e2] sm:py-3"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 rounded-full bg-[#620a85] px-4 py-2.5 font-bold text-white transition-colors hover:bg-[#50086c] sm:py-3"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImageCropModal;
