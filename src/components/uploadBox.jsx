import { useState } from 'react';

import PostCard from './postCard';

function UploadBox({ title, isOn }) {
  const [image, setImage] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(file) {
    const url = URL.createObjectURL(file);
    setImage(url);
  }

  function onDrop(e) {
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
    <div
      className={`relative mb-3 flex aspect-[1/1.3] w-full max-w-[430px] cursor-pointer flex-col items-center justify-center rounded-[20px] bg-[#EBEBEB] transition-all duration-200 md:h-[480px] lg:h-[585px] ${dragOver ? 'bg-[#dcdcdc]' : ''} `}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => document.getElementById('uploadInput').click()}
    >
      <input
        id="uploadInput"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onSelect}
      />

      {image && isOn && title ? (
        <PostCard image={image} title={title} deviceType={'desktop'} />
      ) : image ? (
        <>
          <img
            src={image}
            className="inset-0 h-full w-full cursor-default rounded-[20px] object-cover"
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              removeImage();
            }}
            className="absolute -top-12 left-3 flex h-10 w-10 items-center justify-center transition"
            style={{ zIndex: 50 }}
          >
            <img
              src="/icons/removeTagPurple.svg"
              className="h-full w-full object-contain"
            />
          </button>
        </>
      ) : (
        <>
          <img
            src="/icons/uploadIcon.svg"
            className="pointer-events-none mt-5 w-24 opacity-70 md:w-32"
          />
          <span className="pointer-events-none mt-4 text-center font-Outfit text-[24px] leading-tight text-[#747474] md:text-[38px]">
            Wybierz plik lub przeciągnij go tutaj
          </span>
        </>
      )}
    </div>
  );
}

export default UploadBox;
