import { useState, useEffect } from 'react';

import PostCardUpload from './postCardUpload';

function UploadBox({ title }) {
  const [image, setImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [isOn, setIsOn] = useState(false);

  const [imgRatio, setImgRatio] = useState(null);

  useEffect(() => {
    // 1. Reset imgRatio when image is removed
    if (!image) {
      // setImgRatio(null);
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

  function removeImage() {
    setImage(null);
  }

  return (
    <>
      <div
        className={`relative flex h-[60vh] max-w-[90vw] cursor-pointer flex-col items-center justify-center rounded-[20px] bg-[#EBEBEB] md:h-[480px] lg:h-[585px] ${dragOver ? 'bg-[#dcdcdc]' : ''} `}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() =>
          !image ? document.getElementById('uploadInput').click() : null
        }
        style={{ aspectRatio: 1 / (imgRatio || 1.3) }} //default aspect ratio
      >
        <input
          id="uploadInput"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onSelect}
        />

        {image && isOn && title ? (
          // image uploaded and preview on
          <PostCardUpload image={image} title={title} imgRatio={imgRatio} />
        ) : image ? (
          // image uploaded but preview off
          <>
            <img
              src={image}
              className="inset-0 h-full cursor-default rounded-[20px]"
              alt="preview"
            />
          </>
        ) : (
          // no image uploaded yet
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
        )}
      </div>

      <div className="mt-1 flex w-full items-center justify-between">
        <img
          onClick={removeImage}
          src="/icons/delete.svg"
          alt="remove"
          className={`justfify-self-start h-9 w-9 cursor-pointer items-start justify-items-start self-start ${!image ? 'invisible' : ''}`}
        />

        <Toggle on={isOn} setOn={setIsOn} imageUploaded={image} />
        <div className="w-9"></div>
      </div>
    </>
  );
}

export default UploadBox;

function Toggle({ on, setOn, imageUploaded }) {
  return (
    <div
      onClick={() => setOn(!on)}
      className={`flex h-9 w-16 cursor-pointer items-center rounded-[20px] px-1 transition-colors duration-300 ${on ? 'bg-[#8B0FBC]' : 'bg-[#EBEBEB]'} ${!imageUploaded ? 'invisible' : ''} `}
    >
      <div
        className={`aspect-square h-7 rounded-full bg-white transition-all duration-300 ${on ? 'translate-x-7' : 'translate-x-0'} `}
      ></div>
    </div>
  );
}
