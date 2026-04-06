import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';

function ImageCropModal({ imageSrc, onClose, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleConfirm = () => {
    if (!croppedAreaPixels) return;
    onConfirm(imageSrc, croppedAreaPixels);
  };

  if (!imageSrc) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black bg-opacity-80 p-4 backdrop-blur-sm">
      <div className="relative flex w-full max-w-[500px] flex-col overflow-hidden rounded-[32px] bg-white shadow-2xl">
        <div className="p-6 pb-4 text-center">
          <h2 className="font-Outfit text-2xl font-bold">Crop your picture</h2>
          <p className="text-sm">Pinch or scroll to zoom, drag to move</p>
        </div>

        <div className="relative h-[50vh] w-full touch-none overscroll-none bg-white">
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

        <div className="flex flex-col gap-4 p-6">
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

          <div className="flex justify-between gap-4 pt-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-full bg-[#f1f1f1] px-4 py-3 font-bold transition-colors hover:bg-[#e2e2e2]"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 rounded-full bg-[#620a85] px-4 py-3 font-bold text-white transition-colors hover:bg-[#50086c]"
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
