import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import calculateFontSize from './calculateFontSize';

const baseWidth = 600;

const sizeCache = new Map();

function PostCard({ id, title, image }) {
  const cardRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [imgRatio, setImgRatio] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!image) return;
    const img = new Image();
    img.src = image;
    img.onload = () => {
      setImgRatio(img.height / img.width);
      console.log(img.height / img.width);
    };
  }, [image]);

  let fontSize, displayedTitle, baseHeight;

  if (!imgRatio) {
    fontSize = undefined;
    displayedTitle = title.toUpperCase();
    baseHeight = 'auto';
  } else {
    const calculatedHeight = baseWidth * imgRatio;
    const cacheKey = `${title}-${imgRatio}`;

    if (sizeCache.has(cacheKey)) {
      const cached = sizeCache.get(cacheKey);
      fontSize = cached.size + 'px';
      displayedTitle = cached.transformedText;
    } else {
      const { size, transformedText } = calculateFontSize(
        baseWidth,
        calculatedHeight,
        title,
      );

      sizeCache.set(cacheKey, { size, transformedText });

      fontSize = size + 'px';
      displayedTitle = transformedText;
    }
    baseHeight = `${calculatedHeight}px`;
  }

  useEffect(() => {
    if (!cardRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setScale(entry.contentRect.width / baseWidth);
      }
    });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={() => navigate(`/post/${id}`)}
      className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-[20px] bg-[#DBDBDB50]"
      style={{ aspectRatio: 1 / (imgRatio || 1.3) }}
    >
      <h3
        className="flex items-center justify-center whitespace-pre-wrap break-words bg-cover bg-center text-center font-Outfit font-extrabold text-[#ffffff] text-opacity-70 lg:bg-clip-text lg:text-opacity-0 lg:hover:bg-clip-content lg:hover:text-opacity-100"
        style={{
          fontSize: fontSize,
          lineHeight: '75%',
          backgroundImage: `url(${image})`,
          width: `${baseWidth}px`,
          height: baseHeight,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          flexShrink: 0,
        }}
      >
        {displayedTitle}
      </h3>
    </div>
  );
}

export default React.memo(PostCard);
