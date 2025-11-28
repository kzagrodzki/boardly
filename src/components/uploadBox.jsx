import { useState } from "react";

import PostCardUpload from "./postCardUpload";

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
      className={`
        relative
        flex flex-col justify-center items-center bg-[#EBEBEB]
        rounded-[20px] w-full max-w-[430px]
        aspect-[1/1.3]
        md:h-[480px] lg:h-[585px]
        mb-3
        cursor-pointer
        transition-all duration-200
        ${dragOver ? "bg-[#dcdcdc]" : ""}
      `}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => document.getElementById("uploadInput").click()}
    >
    <input
      id="uploadInput"
      type="file"
      accept="image/*"
      className="hidden"
      onChange={onSelect}
    />

    {(image&&isOn&&title)? 
      <PostCardUpload image={image} title={title} size={'w-full h-full'}/>
      :
      image?
      (
        <>
          <img
            src={image}
            className=" inset-0 w-full h-full object-cover rounded-[20px] cursor-default"
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              removeImage();
            }}
            className="
              absolute -top-12 left-3
              w-10 h-10
              flex items-center justify-center
              transition
            "
            style={{ zIndex: 50 }}
          >
            <img
              src="/icons/removeTagPurple.svg"
              className="w-full h-full object-contain"
            />
          </button>
        </>
      ) : (
        <>
          <img
            src="/icons/uploadIcon.svg"
            className="w-24 md:w-32 mt-5 opacity-70 pointer-events-none"
          />
          <span
            className="text-[#747474] text-[24px] md:text-[38px]
                        font-Outfit text-center mt-4 leading-tight pointer-events-none">
            Wybierz plik lub przeciągnij go tutaj
          </span>
        </>
      )}
    </div>
  );
}

export default UploadBox;
