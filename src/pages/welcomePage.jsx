import { useState, useEffect, useRef } from "react";
// Upewnij się, że masz zainstalowane react-icons: npm install react-icons
// import { FiMenu } from 'react-icons/fi'; 
// import { FaGithub } from 'react-icons/fa'; 

function importAll(r) {
  return r.keys().map(r);
}

// --- IMPORT ZDJĘĆ (Zgodnie z Twoją strukturą folderów) ---
// Zakładamy, że webpack/konfiguracja pozwala na require.context
const travel1 = importAll(require.context('/public/welcomePage/podroze/1', false, /\.(png|jpe?g|svg)$/));
const travel2 = importAll(require.context('/public/welcomePage/podroze/2', false, /\.(png|jpe?g|svg)$/));

const home1 = importAll(require.context('/public/welcomePage/dom/1', false, /\.(png|jpe?g|svg)$/));
const home2 = importAll(require.context('/public/welcomePage/dom/2', false, /\.(png|jpe?g|svg)$/));

const food1 = importAll(require.context('/public/welcomePage/jedzenie/1', false, /\.(png|jpe?g|svg)$/));
const food2 = importAll(require.context('/public/welcomePage/jedzenie/2', false, /\.(png|jpe?g|svg)$/));

const fashion1 = importAll(require.context('/public/welcomePage/moda/1', false, /\.(png|jpe?g|svg)$/));
const fashion2 = importAll(require.context('/public/welcomePage/moda/2', false, /\.(png|jpe?g|svg)$/));

// --- KONFIGURACJA KATEGORII GÓRNEJ SEKCJI ---
const categories = [
  {
    title: "wyjazd za granicę",
    images1: travel1,
    images2: travel2,
    categoryColor: "#3CC4FE"
  },
  {
    title: "wykończenie wnętrza",
    images1: home1,
    images2: home2,
    categoryColor: "#C1AC8E"
  },
  {
    title: "podanie swoich przepisów",
    images1: food1,
    images2: food2,
    categoryColor: "#92101B"
  },
  {
    title: "swój styl ubioru",
    images1: fashion1,
    images2: fashion2,
    categoryColor: "#58523A"
  }
];

// --- PRZYGOTOWANIE ZDJĘĆ DO DOLNYCH SEKCJI ---
// Wybieramy zdjęcia z zaimportowanych już folderów, zamiast picsum.photos

// Sekcja "Odkrywaj": Miks jedzenia i mody (6 zdjęć)
// Bierzemy np. 3 ostatnie zdjęcia z food1 i 3 ostatnie z fashion1
const discoverImages = [
  food1[4], fashion1[4], food1[5],
  fashion1[5], food1[6], fashion1[6]
];

// Sekcja "Zapisuj": Miks domu i podróży (4 zdjęcia)
// Bierzemy zdjęcia z drugich folderów (home2, travel2)
const saveImages = [
  home2[0], travel2[0],
  home2[1], travel2[1]
];

// Zdjęcie do sekcji Portfolio (np. ładne wnętrze jako tło/przykład)
const portfolioImage = home1[2]; 


function WelcomePage() {
  let topPadding = 0;

  const intervalRef = useRef(null);

  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1); // 1 prawo, -1 lewo

  const activeCategoryRef = useRef(activeCategory);

  const { title, images1, images2, categoryColor } = categories[activeCategory];


  // --- ŁADOWANIE ZDJĘĆ (PRELOAD) ---
  useEffect(() => {
    // Łączymy wszystkie tablice zdjęć, aby upewnić się, że wszystko jest w cache
    const allImages = [
      ...travel1, ...travel2,
      ...home1, ...home2,
      ...food1, ...food2,
      ...fashion1, ...fashion2
      // discoverImages i saveImages są podzbiorami powyższych, więc nie musimy ich dodawać oddzielnie
    ];

    let loadedCount = 0;
    if (allImages.length === 0) {
        setLoaded(true);
        return;
    }

    allImages.forEach((src) => {
      if(!src) { // zabezpieczenie przed undefined
          loadedCount++;
          return;
      }
      const img = new Image();
      img.src = src;
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount >= allImages.length) {
          setLoaded(true);
        }
      };
    });
  }, []);
  
  // --- AUTOSLIDE LOGIC ---
  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);


  useEffect(() => {
    startInterval();
    return () => stopInterval();
  }, []);

  function startInterval() {
    intervalRef.current = setInterval(() => {
      setActiveCategory(prev => {
        let next = prev === 3 ? 0 : prev + 1;
        handleCategoryChange(next);
        return prev;
      });
    }, 8000);
  }

  function stopInterval() {
    if(intervalRef.current) {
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

    setTimeout(() => {
      setActiveCategory(i);
    }, 300);

    setTimeout(() => {
      setIsChanging(false);
      startInterval();
    }, 600);
  }

  // Komponent tła zdjęciowego (GÓRA STRONY)
  function PhotosBackground() {
    topPadding = 0; 
    return (
      <div className={
        `flex gap-4 pt-[300px] md:pt-[400px] lg:pt-[450px]
          z-10
          ${isChanging ? "animate-fadeDown" : "animate-fadeUp"}
          transition-transform duration-600 ease-in-out
          scale-75 md:scale-90 lg:scale-100 
        `}>
        
        {images1.map((src, i) => {
          if (i < 4) topPadding += 60;
          else topPadding -= 60;

          // Wyświetlamy tylko jeśli mamy zdjęcie (zabezpieczenie)
          if (!src || !images2[i]) return null;

          return (
            <div
              key={i}
              className="flex flex-col gap-4 hidden md:flex" 
              style={{ marginTop: `${topPadding}px` }}
            >
              <img
                src={src}
                className={`w-[200px] lg:w-[250px] h-[266px] lg:h-[333px] rounded-[20px] opacity-0 animate-fadeUp object-cover`}
                style={{ animationDelay: `${i * 0.1}s` }}
                alt=""
              />
              <img
                src={images2[i]}
                className={`w-[200px] lg:w-[250px] h-[266px] lg:h-[333px] rounded-[20px] opacity-0 animate-fadeUp object-cover`}
                style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
                alt=""
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {!loaded && (<div className="fixed inset-0 bg-white z-50 flex items-center justify-center font-Outfit text-xl text-[#620a85]">Ładowanie inspiracji...</div>)}

      {/* HEADER */}
      <header className="w-full h-[80px] md:h-[100px] bg-white flex flex-row justify-between items-center px-4 md:px-8 fixed z-50 shadow-sm transition-all">
        <h1 className="font-Outfit text-[#620a85] text-[28px] md:text-[38px] font-semibold cursor-pointer">
          Board
          <span className="font-thin">ly</span>
        </h1>

        {/* Mobile Menu Icon */}
        <div className="md:hidden">
          <button className="text-[#620a85] text-3xl focus:outline-none p-2">
            {/* <FiMenu /> */}
          </button>
        </div>

        {/* Desktop Buttons */}
        <div className="hidden md:flex gap-4">
          <button className="bg-[#620a85] text-white font-Outfit font-bold text-[16px] md:text-[20px] rounded-[10px] px-4 md:px-5 py-[8px] md:py-[10px] hover:bg-[#50086d] transition-colors shadow-md hover:shadow-lg">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[16px] md:text-[20px] rounded-[10px] px-4 md:px-5 py-[8px] md:py-[10px] hover:bg-[#636363] transition-colors shadow-md hover:shadow-lg">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="bg-white">

        {/* --- SEKCJA HERO (Bez zmian w designie desktop, responsywna na mobile) --- */}
        <div id="hero-section" className="h-screen flex flex-col justify-center items-center overflow-hidden relative">
          <div className="
            z-20 flex flex-col items-center 
            justify-between
            h-[calc(100vh-128px)]
            absolute top-24 md:top-32
            w-full
            pointer-events-none 
          ">
            {/* Tytuły */}
            <div className="flex flex-col items-center pointer-events-auto text-center px-4">
              <h1 className="font-Outfit font-semibold text-[42px] md:text-[64px] lg:text-[81px] leading-tight md:leading-none text-gray-800 transition-all">
                Znajdź inspirację na
              </h1>

              <h1
                className={`font-Outfit font-semibold text-[42px] md:text-[64px] lg:text-[81px] leading-tight md:leading-none
                  transition-colors duration-300
                  ${
                    isChanging
                      ? (direction === 1
                          ? "animate-slideOutRight"
                          : "animate-slideOutLeft")
                      : (direction === 1
                          ? "animate-slideInLeft"
                          : "animate-slideInRight")
                  }`}
                style={{ color: categoryColor }}>
                {title}
              </h1>

              {/* Kropki nawigacji */}
              <div className="flex flex-row justify-center gap-3 md:gap-4 mt-6 w-full md:w-64 ">
                {[0, 1, 2, 3].map((i) => (
                  <button
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className={`rounded-full w-3 h-3 md:w-6 md:h-6 cursor-pointer transition-all duration-300 focus:outline-none hover:scale-125`}
                    style={{
                      backgroundColor:
                        activeCategory === i ? categoryColor : "#DBDBDB",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Dolny przycisk w Hero */}
            <div className="font-Outfit font-bold text-[24px] md:text-[35px]  
              flex
              justify-center
              pt-40 md:pt-56
              pb-8 md:pb-12
              w-full 
              transition-all duration-300
              bg-[linear-gradient(to_top,rgba(255,255,255,1)_30%,rgba(255,255,255,0.7)_70%,rgba(255,255,255,0)_100%)]
              pointer-events-auto 
              "
              style={{color: categoryColor}}
            >
              <button className="justify-self-end hover:translate-y-1 transition-transform" type="button">
                  Zobacz jak to działa
              </button>
            </div>
          </div>

          <PhotosBackground />
        </div>

        {/* --- SEKCJA 2: ODKRYWAJ (Pinterest Style) --- */}
        <section id="discover-ideas" className="py-20 bg-white px-6 md:px-12 lg:px-24">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center gap-12 lg:gap-24">
            
            {/* Tekst */}
            <div className="md:w-1/2 text-center md:text-left flex flex-col gap-6">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-Outfit font-bold text-[#620a85] leading-tight">
                Odkrywaj nowe <br/> pomysły
              </h2>
              <p className="text-xl md:text-2xl text-gray-600 font-light max-w-lg mx-auto md:mx-0">
                Przeglądaj tysiące inspiracji kulinarnych, modowych trendów i pomysłów na wystrój. Świat jest pełen kolorów – znajdź te swoje.
              </p>
              <div>
                <button className="bg-[#620a85] text-white font-Outfit font-bold text-xl rounded-full px-8 py-4 hover:bg-[#50086d] transition-all shadow-xl hover:scale-105">
                  Zacznij odkrywać
                </button>
              </div>
            </div>

            {/* Grid zdjęć (lokalne pliki) */}
            <div className="md:w-1/2 grid grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[200px]">
              {discoverImages.map((src, index) => (
                <div 
                  key={index} 
                  className={`relative overflow-hidden rounded-[30px] shadow-lg group cursor-pointer ${index === 1 ? 'row-span-2' : ''}`}
                >
                  <img 
                    src={src} 
                    alt={`Inspiracja ${index}`} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all duration-300"></div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* --- SEKCJA 3: ZAPISUJ (Pinterest Style) --- */}
        <section id="save-ideas" className="py-20 bg-[#FFE2EB]/30 px-6 md:px-12 lg:px-24">
          <div className="max-w-[1400px] mx-auto flex flex-col-reverse md:flex-row items-center gap-12 lg:gap-24">
            
            {/* Grid zdjęć (lokalne pliki) */}
            <div className="md:w-1/2 grid grid-cols-2 gap-4 w-full">
               {saveImages.map((src, index) => (
                <div 
                  key={index} 
                  className={`relative overflow-hidden rounded-[30px] shadow-lg group cursor-pointer h-[250px] md:h-[350px] ${index % 2 !== 0 ? 'mt-8 md:mt-16' : ''}`}
                >
                  <img 
                    src={src} 
                    alt={`Zapisane ${index}`} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                </div>
              ))}
            </div>

            {/* Tekst */}
            <div className="md:w-1/2 text-center md:text-left flex flex-col gap-6">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-Outfit font-bold text-[#92101B] leading-tight">
                Zapisuj to, <br/> co kochasz
              </h2>
              <p className="text-xl md:text-2xl text-gray-600 font-light max-w-lg mx-auto md:mx-0">
                Zbieraj ulubione pomysły na tablicach. Planujesz remont? A może wakacje życia? Uporządkuj swoje marzenia w jednym miejscu.
              </p>
              <div>
                <button className="bg-[#92101B] text-white font-Outfit font-bold text-xl rounded-full px-8 py-4 hover:bg-[#7a0d16] transition-all shadow-xl hover:scale-105">
                  Utwórz tablicę
                </button>
              </div>
            </div>

          </div>
        </section>

        <section id="github-portfolio" className="py-24 bg-white px-6 md:px-12 text-center border-t border-gray-100">
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            
            <div className="mb-6 inline-block p-3 rounded-full bg-gray-100">
               {/* <FaGithub className="text-5xl text-[#333]" /> */}
            </div>

            <h2 className="text-3xl md:text-5xl font-Outfit font-bold text-[#333] mb-6 leading-tight">
              Projekt Portfolio
            </h2>
            
            <a 
              href="https://github.com/kzagrodzki" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group"
            >
              <h3 className="text-4xl md:text-6xl font-Outfit font-black text-transparent bg-clip-text bg-gradient-to-r from-[#620a85] to-[#92101B] hover:opacity-80 transition-opacity cursor-pointer mb-8">
                @kzagrodzki
              </h3>
            </a>

            <p className="text-xl text-gray-500 mb-12 max-w-2xl font-light">
              Boardly to aplikacja typu "Masonry Layout" inspirowana Pinterestem. 
              <br/>Zbudowana w React, Tailwind CSS z dbałością o optymalizację renderowania.
            </p>
            
            <a 
              href="https://github.com/kzagrodzki" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-[#24292e] text-white font-Outfit font-bold text-lg md:text-xl rounded-full px-8 py-4 hover:bg-[#333] transition-all shadow-lg hover:translate-y-[-2px]"
            >
              {/* <FaGithub className="text-2xl" /> */}
              Zobacz kod na GitHubie
            </a>



          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-gray-50 border-t border-gray-200 py-10 text-center font-Outfit">
        <p className="text-gray-400 text-sm">
          &copy; {new Date().getFullYear()} Boardly made by <a className="font-bold" href="https://github.com/kzagrodzki" target="_blank" rel="noopener noreferrer">@kzagrodzki</a>
        </p>
        <p className="text-gray-400 text-sm">
          Zdjęcia pochodzą ze stron:
          <a className="font-bold" href="https://www.pexels.com" target="_blank" rel="noopener noreferrer"> pexels</a>
          <a className="font-bold" href="https://www.unsplash.com" target="_blank" rel="noopener noreferrer">, unsplash </a>
          oraz z mojej prywatnej galerii
        </p>
      </footer>
    </>
  );
}

export default WelcomePage;