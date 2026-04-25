import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import calculateFontSize from './calculateFontSize';

const baseWidth = 600;
const sizeCache = new Map();

// 1. DODANO deviceType DO PROPSÓW
function PostCard({ id, title, image, deviceType, imageRatio }) {
  const cardRef = useRef(null);
  const [scale, setScale] = useState(null);

  // NOWE: Stan do lazy loadingu
  const [isVisible, setIsVisible] = useState(false);

  const navigate = useNavigate();

  const getThumbnailUrl = (originalUrl) => {
    if (!originalUrl) return '';

    // Zastępujemy oryginalne rozszerzenie (np. .jpg, .png) sufiksem i wymuszamy .webp
    // Zostawiamy $2, czyli wszystkie parametry z tokenem (np. ?alt=media&token=...)
    let url = originalUrl.replace(/(\.[\w\d]+)(\?.*)?$/i, '_350x9999.webp$2');

    // Usunęliśmy linijkę z 'thumbnails', ponieważ wtyczka zapisuje
    // teraz miniaturki bezpośrednio w głównym folderze 'posts/'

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

    // 1. ResizeObserver (zostaje bez zmian)
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setScale(entry.contentRect.width / baseWidth);
      }
    });
    resizeObserver.observe(cardRef.current);

    // 2. NOWY IntersectionObserver do Lazy Loadingu
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        // Jeśli kafelek pojawia się w polu widzenia (z marginesem 300px)
        if (entry.isIntersecting) {
          setIsVisible(true);
          intersectionObserver.disconnect(); // Odpinamy, bo ładujemy obrazek tylko raz
        }
      },
      {
        rootMargin: '300px', // Zacznie ładować zdjęcie 300px ZANIM kafelek wjedzie na ekran
      },
    );
    intersectionObserver.observe(cardRef.current);

    // Sprzątanie
    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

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
          // ZMIANA TUTAJ: Renderujemy link tylko, jeśli kafelek jest (lub był) widoczny
          backgroundImage: isVisible ? `url(${thumbnailUrl})` : 'none',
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
