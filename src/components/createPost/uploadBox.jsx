import { useState, useEffect, useRef } from 'react';
import PostCardUpload from './postCardUpload';

function UploadBox({ title, onImageSelect }) {
  const [image, setImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef(null);

  const [imgRatio, setImgRatio] = useState(null);

  useEffect(() => {
    // 1. Reset imgRatio when image is removed
    if (!image) {
      return;
    }

    // 2. Calculate imgRatio when a new image is set
    const img = new Image();
    img.src = image;
    img.onload = () => {
      setImgRatio(img.height / img.width);
    };

    // Cleanup function (prevents memory leaks)
    return () => {
      if (image.startsWith('blob:')) {
        URL.revokeObjectURL(image);
      }
    };
  }, [image]);

  function handleFile(file) {
    const url = URL.createObjectURL(file);
    setImage(url);
    if (onImageSelect) onImageSelect(file);
  }

  function onDrop(e) {
    if (image) return;
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onSelect(e) {
    const file = e.target.files[0];
    if (file) handleFile(file);
  }

  function removeImage(e) {
    if (e) e.stopPropagation();
    setImage(null);
    if (onImageSelect) onImageSelect(null);

    // ZMIANA: Czyścimy input, żeby można było wgrać ten sam plik ponownie
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div
      className={`relative flex max-h-[60vh] max-w-[90vw] flex-col items-center justify-center rounded-[20px] md:h-[480px] md:min-h-[300px] lg:mb-0 lg:mt-0 lg:h-[585px] lg:max-h-none lg:max-w-[60vw] ${
        !image
          ? 'h-[60vh] w-[90vw] max-w-[450px] cursor-pointer bg-[#EBEBEB] md:max-w-none lg:w-[450px]'
          : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => (!image ? fileInputRef.current.click() : null)}
      style={image && imgRatio ? { aspectRatio: 1 / imgRatio } : {}}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onSelect}
      />

      {!image ? (
        // WIDOK BEZ ZDJĘCIA (DEFAULT)
        <>
          <img
            src="/icons/uploadIcon.svg"
            className="pointer-events-none mt-5 w-24 opacity-70 md:w-32"
            alt="upload icon"
          />
          <span className="pointer-events-none mt-4 text-center font-Outfit text-[24px] leading-tight text-[#747474] md:text-[38px]">
            Upload a file <br /> or drag and drop
          </span>
        </>
      ) : (
        // WIDOK PO WGRANIU ZDJĘCIA (COOL DESIGN)
        <div className="animate-fadeInScaleOut relative h-full w-full">
          {title ? (
            <PostCardUpload image={image} title={title} imgRatio={imgRatio} />
          ) : (
            <img
              src={image}
              className="inset-0 h-full w-full cursor-default rounded-[20px] object-cover shadow-sm"
              alt="preview"
            />
          )}

          {/* PERMANENTNY PRZYCISK USUWANIA W PRAWYM GÓRNYM ROGU */}
          <button
            onClick={removeImage}
            title="Remove image"
            className="absolute -right-4 -top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#ff0000] text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-[#c1001d] active:scale-90"
          >
            <img
              src="/icons/closeIcon.svg"
              className="h-8 w-8"
              alt="upload icon"
            />
          </button>
        </div>
      )}
    </div>
  );
}

export default UploadBox;
