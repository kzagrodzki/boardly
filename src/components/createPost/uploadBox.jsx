import { useState, useEffect, useRef } from 'react';
import PostCardUpload from './postCardUpload';

function UploadBox({ title, onImageSelect }) {
  // Zostawiamy oryginalne stany
  const [image, setImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const [imgRatio, setImgRatio] = useState(null);

  useEffect(() => {
    if (!image) {
      setImgRatio(null);
      return;
    }
    const img = new Image();
    img.src = image;
    img.onload = () => {
      setImgRatio(img.height / img.width);
    };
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
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-[20px] lg:mb-0 lg:mt-0 ${
        !image
          ? 'h-[60vh] w-[90vw] max-w-[450px] cursor-pointer bg-[#EBEBEB] md:h-[480px] md:min-h-[300px] md:max-w-none lg:h-[585px] lg:w-[450px]'
          : 'h-[min(60vh,calc(90vw*var(--ratio)))] w-auto md:h-[min(480px,calc(80vw*var(--ratio)))] lg:h-[min(585px,calc(55vw*var(--ratio)))]'
      } ${dragOver ? 'border-boardlyPurple scale-105 border-4 border-dashed bg-purple-50' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => (!image ? fileInputRef.current.click() : null)}
      style={
        image
          ? { aspectRatio: 1 / (imgRatio || 1.3), '--ratio': imgRatio || 1.3 }
          : {}
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onSelect}
      />

      {!image ? (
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
        <div className="animate-fadeInScaleOut relative h-full w-full">
          {title ? (
            // ZMIANA: Dodajemy onClick, a kursor to pointer
            <div onClick={removeImage} className="h-full w-full cursor-pointer">
              <PostCardUpload image={image} title={title} imgRatio={imgRatio} />
            </div>
          ) : (
            // ZMIANA: Kliknięcie w samo zdjęcie
            <img
              src={image}
              onClick={removeImage}
              className="inset-0 h-full w-full cursor-pointer rounded-[20px] object-cover shadow-sm"
              alt="preview"
            />
          )}
          {/* Znaczek "X" został oficjalnie zlikwidowany! */}
        </div>
      )}
    </div>
  );
}

export default UploadBox;
