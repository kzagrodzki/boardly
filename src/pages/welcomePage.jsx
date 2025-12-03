import { useState, useEffect, useRef, useMemo } from "react";

// --- Funkcje pomocnicze ---
function importAll(r) {
  return r.keys().map(r);
}

// Zakładam, że ścieżki i pliki istnieją jak w oryginale
const travel1 = importAll(require.context('/public/welcomePage/podroze/1', false, /\.(png|jpe?g|svg)$/));
const travel2 = importAll(require.context('/public/welcomePage/podroze/2', false, /\.(png|jpe?g|svg)$/));
const home1 = importAll(require.context('/public/welcomePage/dom/1', false, /\.(png|jpe?g|svg)$/));
const home2 = importAll(require.context('/public/welcomePage/dom/2', false, /\.(png|jpe?g|svg)$/));
const food1 = importAll(require.context('/public/welcomePage/jedzenie/1', false, /\.(png|jpe?g|svg)$/));
const food2 = importAll(require.context('/public/welcomePage/jedzenie/2', false, /\.(png|jpe?g|svg)$/));
const fashion1 = importAll(require.context('/public/welcomePage/moda/1', false, /\.(png|jpe?g|svg)$/));
const fashion2 = importAll(require.context('/public/welcomePage/moda/2', false, /\.(png|jpe?g|svg)$/));

function WelcomePage() {
  // --- Dane (Memoizowane dla wydajności) ---
  const categories = useMemo(() => [
    {
      title: "wyjazd za granicę",
      description: "Odkrywaj nowe miejsca i planuj podróże marzeń.",
      images1: travel1,
      images2: travel2,
      categoryColor: "#3CC4FE",
      bgColor: "#EAF9FF" // Jasne tło dla sekcji info
    },
    {
      title: "wykończenie wnętrza",
      description: "Znajdź inspiracje do swojego domu i ogrodu.",
      images1: home1,
      images2: home2,
      categoryColor: "#C1AC8E",
      bgColor: "#F7F3EB"
    },
    {
      title: "podanie swoich przepisów",
      description: "Zbieraj przepisy na pyszne dania i desery.",
      images1: food1,
      images2: food2,
      categoryColor: "#92101B",
      bgColor: "#FFEBEB"
    },
    {
      title: "swój styl ubioru",
      description: "Eksperymentuj z modą i znajdź swój unikalny look.",
      images1: fashion1,
      images2: fashion2,
      categoryColor: "#58523A",
      bgColor: "#F5F5F0"
    }
  ], []);

  // --- Stan i Refs ---
  const intervalRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1);
  const activeCategoryRef = useRef(activeCategory);

  const { title, images1, images2, categoryColor } = categories[activeCategory];

  // --- Efekty ---
  
  // Preloading zdjęć
  useEffect(() => {
    const allImages = [
      ...travel1, ...travel2, ...home1, ...home2,
      ...food1, ...food2, ...fashion1, ...fashion2
    ];
    let loadedCount = 0;
    
    // Optymalizacja: Jeśli nie ma zdjęć, od razu ustaw loaded
    if (allImages.length === 0) {
        setLoaded(true);
        return;
    }

    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === allImages.length) setLoaded(true);
      };
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Synchronizacja Ref
  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  // Autoslide Interval
  useEffect(() => {
    startInterval();
    return () => stopInterval();
  }, []);

  function startInterval() {
    stopInterval(); // Safety clear
    intervalRef.current = setInterval(() => {
      setActiveCategory(prev => {
        let next = prev === 3 ? 0 : prev + 1;
        handleCategoryChange(next);
        return prev; // Stan zaktualizuje się w handleCategoryChange timeout
      });
    }, 8000);
  }

  function stopInterval() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function handleCategoryChange(i) {
    const current = activeCategoryRef.current;
    if (i === current || isChanging) return;

    stopInterval();
    setDirection(i > current ? 1 : -1);
    setIsChanging(true);

    // Sekwencja animacji
    setTimeout(() => {
      setActiveCategory(i);
    }, 300);

    setTimeout(() => {
      setIsChanging(false);
      startInterval(); // Restart po zakończeniu animacji
    }, 600);
  }
  
  const scrollToContent = () => {
    const contentElement = document.getElementById('content-start');
    if(contentElement) contentElement.scrollIntoView({ behavior: 'smooth' });
  };

  // --- Render ---

  if (!loaded) return <div className="h-screen w-full bg-white animate-pulse" />; // Prosty loader

  return (
    <>
      {/* HEADER - Responsywny */}
      <header className="w-full h-[80px] lg:h-[100px] bg-white flex flex-row justify-between items-center px-4 lg:px-8 fixed z-50 shadow-sm lg:shadow-none transition-all">
        <h1 className="font-Outfit text-[#620a85] text-[28px] lg:text-[38px] font-semibold flex items-center">
          Board<span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-2 lg:gap-4">
          <button className="bg-[#620a85] text-white font-Outfit font-bold text-sm lg:text-[20px] rounded-[10px] px-3 lg:px-5 py-2 lg:py-[10px] hover:bg-[#50086b] transition-colors">
            Zaloguj się
          </button>
          <button className="bg-[#E2E2E2] text-black lg:bg-[#747474] lg:text-white font-Outfit font-bold text-sm lg:text-[20px] rounded-[10px] px-3 lg:px-5 py-2 lg:py-[10px] hover:bg-[#d1d1d1] lg:hover:bg-[#5e5e5e] transition-colors">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="w-full overflow-x-hidden">
        
        {/* HERO SECTION */}
        <div className="h-screen relative flex flex-col items-center justify-start overflow-hidden pt-32 lg:pt-0">
            
            {/* Tekst Hero */}
            <div className="z-20 flex flex-col items-center justify-center w-full mt-8 lg:mt-32 px-4 text-center">
              <h1 className="font-Outfit font-semibold text-4xl sm:text-5xl md:text-6xl lg:text-[81px] leading-tight text-gray-800">
                Znajdź inspirację na
              </h1>

              <h1
                className={`font-Outfit font-semibold text-4xl sm:text-5xl md:text-6xl lg:text-[81px] leading-tight min-h-[1.2em]
                  ${isChanging
                      ? (direction === 1 ? "animate-slideOutRight" : "animate-slideOutLeft")
                      : (direction === 1 ? "animate-slideInLeft" : "animate-slideInRight")
                  }`}
                style={{ color: categoryColor }}
              >
                {title}
              </h1>

              {/* Kropki nawigacji */}
              <div className="flex flex-row justify-center gap-3 mt-6 lg:mt-8">
                {categories.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className={`rounded-full w-3 h-3 lg:w-4 lg:h-4 cursor-pointer transition-all duration-300`}
                    style={{
                      backgroundColor: activeCategory === i ? categoryColor : "#DBDBDB",
                      transform: activeCategory === i ? 'scale(1.2)' : 'scale(1)'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Background Grid */}
            <PhotosBackground 
                images1={images1} 
                images2={images2} 
                isChanging={isChanging} 
            />

            {/* Przycisk na dole Hero */}
            <div className={`
              absolute bottom-0 w-full z-30 pb-8 pt-20
              flex justify-center 
              bg-[linear-gradient(to_top,#ffffff_40%,rgba(255,255,255,0)_100%)]
            `}>
                <button 
                  onClick={scrollToContent}
                  className="animate-bounce font-Outfit font-bold text-xl lg:text-[24px] flex flex-col items-center gap-2 transition-colors duration-300"
                  style={{ color: categoryColor }}
                >
                  <span>Zobacz jak to działa</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
            </div>
        </div>

        {/* CONTENT SECTIONS (Pinterest Style) */}
        <div id="content-start">
            {categories.map((cat, index) => (
                <InfoSection key={index} data={cat} index={index} />
            ))}
        </div>
        
        {/* Call to Action Footer */}
        <div className="w-full h-[50vh] bg-[#620a85] relative flex flex-col items-center justify-center text-center px-4 overflow-hidden">
             {/* Ozdobne tło (opcjonalne) */}
             <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
             
             <h2 className="font-Outfit font-bold text-4xl lg:text-6xl text-white mb-8 z-10 relative">
                 Dołącz do Boardly
             </h2>
             <button className="bg-white text-[#620a85] font-Outfit font-bold text-xl lg:text-2xl rounded-full px-8 py-4 hover:scale-105 transition-transform z-10 shadow-xl">
                 Zarejestruj się za darmo
             </button>
        </div>

      </main>
    </>
  );
}

// --- Komponent Tła (Zoptymalizowany) ---
function PhotosBackground({ images1, images2, isChanging }) {
  // Obliczanie offsetu w sposób czysty (bez mutacji zmiennej zewnętrznej)
  // Tworzymy "piramidę": 0->Low, 1->High, 2->Highest, 3->High...
  const getOffset = (index) => {
    // Prosta wizualizacja na bazie sinusa lub ręcznej mapy dla estetyki
    const offsets = [80, 160, 240, 160, 80, 0, 80, 160]; 
    return offsets[index % offsets.length] || 100;
  };

  return (
    <div className={`
        absolute top-0 left-0 w-full h-full 
        flex justify-center gap-3 lg:gap-6 
        pt-[30vh] lg:pt-[450px]
        z-10 overflow-hidden opacity-50 lg:opacity-100
        transition-opacity duration-500
        ${isChanging ? "animate-fadeDown opacity-0" : "animate-fadeUp opacity-100"}
    `}>
      {images1.slice(0, 5).map((src, i) => { // Ograniczamy do 5 kolumn dla wydajności
        const marginTop = getOffset(i);
        
        return (
          <div
            key={i}
            className={`
                flex flex-col gap-3 lg:gap-6 transition-transform duration-700 ease-out
                ${i === 0 || i === 4 ? 'hidden xl:flex' : ''} // Ukrywamy skrajne kolumny na mniejszych ekranach
                ${i === 1 || i === 3 ? 'hidden md:flex' : 'flex'} // Tylko środkowa kolumna na mobile
            `}
            style={{ 
                marginTop: `${marginTop}px`,
                // Dodajemy lekki parallax lub przesunięcie dla dynamiki
            }}
          >
            <div className="relative group">
                <img
                src={src}
                className="w-[160px] h-[240px] lg:w-[236px] lg:h-[350px] object-cover rounded-[16px] lg:rounded-[24px] shadow-lg"
                alt="inspiration"
                loading="lazy"
                />
            </div>
            <div className="relative group">
                <img
                src={images2[i]}
                className="w-[160px] h-[240px] lg:w-[236px] lg:h-[350px] object-cover rounded-[16px] lg:rounded-[24px] shadow-lg"
                alt="inspiration"
                loading="lazy"
                />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- Nowy Komponent Sekcji (Pinterest Style) ---
function InfoSection({ data, index }) {
    const isEven = index % 2 === 0;

    return (
        <div 
            className="w-full min-h-screen flex flex-col lg:flex-row items-center justify-center px-6 lg:px-20 py-12 lg:py-0 overflow-hidden"
            style={{ backgroundColor: data.bgColor }}
        >
            {/* Tekst */}
            <div className={`
                flex flex-col justify-center items-center lg:items-start text-center lg:text-left
                w-full lg:w-1/2 max-w-xl z-10 mb-10 lg:mb-0
                ${isEven ? 'lg:order-1' : 'lg:order-2 lg:pl-20'}
                ${isEven ? 'lg:pr-20' : ''}
            `}>
                <h2 
                    className="font-Outfit font-bold text-4xl lg:text-6xl mb-6 leading-tight"
                    style={{ color: data.categoryColor }}
                >
                    {data.title}
                </h2>
                <p 
                    className="font-Outfit text-xl lg:text-2xl font-light text-gray-700 mb-8"
                    style={{ color: data.categoryColor }} 
                >
                    {data.description}
                </p>
                <button 
                    className="text-white font-Outfit font-bold text-lg px-8 py-4 rounded-full transition-transform hover:scale-105 shadow-md"
                    style={{ backgroundColor: data.categoryColor }}
                >
                    Odkryj więcej
                </button>
            </div>

            {/* Obraz / Grid */}
            <div className={`
                w-full lg:w-1/2 h-[400px] lg:h-[600px] relative
                ${isEven ? 'lg:order-2' : 'lg:order-1'}
            `}>
                {/* Główny obraz */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-full h-full max-w-md mx-auto">
                        <img 
                            src={data.images1[0]} 
                            className="absolute top-0 right-0 w-2/3 h-2/3 object-cover rounded-[30px] shadow-2xl z-10 transform translate-x-4 -translate-y-4"
                            alt="Main"
                        />
                        <img 
                            src={data.images2[0]} 
                            className="absolute bottom-0 left-0 w-2/3 h-2/3 object-cover rounded-[30px] shadow-2xl z-20 transform -translate-x-4 translate-y-4"
                            alt="Secondary"
                        />
                         {/* Ozdobny element SVG */}
                         <div 
                            className="absolute top-1/2 left-1/2 w-full h-full border-4 rounded-full opacity-20 transform -translate-x-1/2 -translate-y-1/2 scale-110"
                            style={{ borderColor: data.categoryColor }}
                         />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WelcomePage;