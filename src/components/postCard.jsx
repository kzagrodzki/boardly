import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import calculateFontSize from './calculateFontSize';

const baseWidth = 600;
const sizeCache = new Map();

// 1. DODANO deviceType DO PROPSÓW
function PostCard({ id, title, image, deviceType, imageRatio }) {
  const cardRef = useRef(null);
  const [scale, setScale] = useState(null);

  const navigate = useNavigate();

  const getThumbnailUrl = (originalUrl) => {
    if (!originalUrl) return '';

    // 1. Dodajemy sufiks z wymiarami (_350x9999) do nazwy pliku
    let url = originalUrl.replace(/(\.[\w\d]+)(\?.*)?$/i, '_350x9999$1$2');

    // 2. Wstrzykujemy nowy folder do ścieżki
    // Zamieniamy 'posts/' (posts%2F) na 'posts/thumbnails/' (posts%2Fthumbnails%2F)
    url = url.replace('posts%2F', 'posts%2Fthumbnails%2F');

    // return originalUrl; // ZAMIENIAMY NA ORYGINALNY URL, BO I TAK UŻYWAMY TYLKO DO FONTU, A NIE DO OBRAZU
    return url;
  };

  // Od razu przygotowujemy zoptymalizowany link
  const thumbnailUrl = getThumbnailUrl(image);

  const calculatedHeight = baseWidth * imageRatio;

  // ZMIANA 3: Klucz w pamięci podręcznej używa teraz wprost `imageRatio` przekazanego z bazy.
  const cacheKey = `${title}-${imageRatio}`;

  let fontSize, displayedTitle;

  // Cała logika czcionki działa teraz błyskawicznie, bo `calculatedHeight` jest dostępne od razu
  if (sizeCache.has(cacheKey)) {
    const cached = sizeCache.get(cacheKey);
    fontSize = cached.size + 'px';
    displayedTitle = cached.transformedText;
  } else {
    const safeTitle = title || 'UNTITLED';
    const { size, transformedText } = calculateFontSize(
      baseWidth,
      calculatedHeight,
      safeTitle,
    );

    sizeCache.set(cacheKey, { size, transformedText });

    fontSize = size + 'px';
    displayedTitle = transformedText;
  }

  const baseHeight = `${calculatedHeight}px`;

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

  // console.log(image);
  // console.log(thumbnailUrl);

  const isDesktop = deviceType === 'desktop';

  return (
    <div
      ref={cardRef}
      onClick={() => navigate(`/post/${id}`)}
      className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-[20px] bg-[#DBDBDB50]"
      style={{ aspectRatio: 1 / (imageRatio || 1.3) }}
    >
      <h3
        // 3. WARUNKOWE KLASY ZAMIAST lg:
        className={`flex items-center justify-center whitespace-pre-wrap break-words bg-cover bg-center text-center font-Outfit font-extrabold text-[#ffffff] ${
          scale === null
            ? 'opacity-0'
            : isDesktop
              ? 'bg-clip-text text-opacity-0 hover:bg-clip-content hover:text-opacity-100'
              : 'text-opacity-70'
        }`}
        style={{
          fontSize: fontSize,
          lineHeight: '75%',
          backgroundImage: `url(${thumbnailUrl})`,
          width: `${baseWidth}px`,
          height: baseHeight,
          transform: `scale(${scale || 1})`,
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
