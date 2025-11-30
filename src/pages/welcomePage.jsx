import { useState, useEffect, useRef } from "react";

function importAll(r) {
  return r.keys().map(r);
}

const travel1 = importAll(require.context('/public/welcomePage/podroze/1', false, /\.(png|jpe?g|svg)$/));
const travel2 = importAll(require.context('/public/welcomePage/podroze/2', false, /\.(png|jpe?g|svg)$/));

const home1 = importAll(require.context('/public/welcomePage/dom/1', false, /\.(png|jpe?g|svg)$/));
const home2 = importAll(require.context('/public/welcomePage/dom/2', false, /\.(png|jpe?g|svg)$/));

const food1 = importAll(require.context('/public/welcomePage/jedzenie/1', false, /\.(png|jpe?g|svg)$/));
const food2 = importAll(require.context('/public/welcomePage/jedzenie/2', false, /\.(png|jpe?g|svg)$/));

const fashion1 = importAll(require.context('/public/welcomePage/moda/1', false, /\.(png|jpe?g|svg)$/));
const fashion2 = importAll(require.context('/public/welcomePage/moda/2', false, /\.(png|jpe?g|svg)$/));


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


function WelcomePage() {
  let topPadding = 0; // Used for Desktop Wave logic only

  const intervalRef = useRef(null);

  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1); // 1 prawo, -1 lewo

  const activeCategoryRef = useRef(activeCategory);

  const { title, images1, images2, categoryColor } = categories[activeCategory];


  // Loading images
  useEffect(() => {
    const allImages = [
      ...travel1, ...travel2,
      ...home1, ...home2,
      ...food1, ...food2,
      ...fashion1, ...fashion2
    ];

    let loadedCount = 0;

    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === allImages.length) {
          setLoaded(true);
        }
      };
    });
  }, []);
  
  // Autoslide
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
      setActiveCategory(i);
      setIsChanging(false);
      startInterval();
    }, 600);
  }

  return (
    <>
      {!loaded && (<div/>)}

      {/* --- MOBILE BRANDING (Fixed Top Left) --- */}
      <div className="md:hidden fixed top-6 left-6 z-50">
         <img src="/icons/logo.svg" alt="Boardly Logo" className="w-10 h-10 shadow-sm rounded-xl" />
      </div>

      {/* --- DESKTOP HEADER (Hidden on Mobile) --- */}
      <header className="hidden md:flex w-full h-[100px] bg-white flex-row justify-between items-center px-8 fixed z-50">
        <h1 className="font-Outfit text-[#620a85] text-[38px] font-semibold">
          Board
          <span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-4">
          <button className="bg-[#620a85] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="min-h-screen md:h-[300vh] w-full overflow-x-hidden">

        <div className="h-screen flex flex-col justify-center items-center overflow-hidden relative w-full">

          {/* TEXT CONTENT LAYER */}
          <div className="
            z-20 flex flex-col items-center 
            justify-between
            h-[calc(100vh-140px)] md:h-[calc(100vh-128px)] 
            absolute top-24 md:top-32
            w-full
            px-4 md:px-0
          ">

            {/* Top Text Section */}
            <div className="flex flex-col items-center w-full">
              <h1 className="font-Outfit font-semibold text-[45px] md:text-[81px] leading-none text-center drop-shadow-md md:drop-shadow-none bg-white/30 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none rounded-xl px-2">
                Znajdź inspirację na
              </h1>

              <div className="relative w-full h-[80px] md:h-[100px] flex justify-center items-center mt-2">
                 <h1
                  className={`font-Outfit font-semibold text-[45px] md:text-[81px] leading-none text-center absolute drop-shadow-md md:drop-shadow-none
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
              </div>

              {/* Dots */}
              <div className="flex flex-row justify-between mt-6 w-48 md:w-64 bg-white/50 md:bg-transparent rounded-full px-4 py-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className={`rounded-full w-4 h-4 md:w-6 md:h-6 cursor-pointer transition-all border border-white/50 md:border-transparent`}
                    style={{
                      backgroundColor:
                        activeCategory === i ? categoryColor : "#DBDBDB",
                    }}
                  />
                ))}
              </div>
            </div>

              {/* Bottom CTA Section */}
              <div className="font-Outfit font-bold text-[18px] md:text-[35px]  
              flex
              justify-center
              items-end md:items-start
              pt-0 md:pt-56
              pb-20 md:pb-2
              w-full 
              h-full
              transition-all duration-300
              bg-[linear-gradient(to_top,rgba(255,255,255,1)_15%,rgba(255,255,255,0)_100%)]
              md:bg-[linear-gradient(to_top,rgba(255,255,255,0.9)_20%,rgba(255,255,255,0)_100%)]
              "
              style={{color: categoryColor}}
              >
                <button className="justify-self-end mb-4 md:mb-0 hover:opacity-80 transition-opacity" type="button">
                  Zobacz jak to działa
                </button>
              </div>

            </div>

          {PhotosBackground()}

        </div>
        
        {/* Next Section Placeholder */}
        <div className="h-screen flex flex-col justify-center items-center overflow-clip bg-blue-600 lg:hidden md:flex">
             {/* Content */}
        </div>
      </main>

      {/* --- MOBILE BOTTOM NAVBAR (Fixed) --- */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t border-gray-100 p-4 z-50 flex gap-3 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] pb-6">
         <button className="flex-1 bg-[#620a85] text-white font-Outfit font-bold text-[16px] rounded-[12px] py-3 shadow-md active:scale-95 transition-transform">
            Zaloguj się
          </button>
          <button className="flex-1 bg-[#F5F5F5] text-[#747474] font-Outfit font-bold text-[16px] rounded-[12px] py-3 border border-gray-200 shadow-sm active:scale-95 transition-transform">
            Zarejestruj się
          </button>
      </nav>
    </>
  );


  function PhotosBackground() {
    topPadding = 0; // Reset for desktop calculation

    return (
      <>
        {/* --- MOBILE LAYOUT: Masonry Grid (Hidden on Desktop) --- */}
        <div className={`
          md:hidden
          absolute top-0 left-0 w-full h-full
          px-4 pt-32 pb-32
          overflow-hidden
          ${isChanging ? "animate-fadeOut" : "animate-fadeIn"}
        `}>
           {/* We use columns-2 to create a Pinterest-style waterfall effect */}
           <div className="columns-2 gap-3 space-y-3">
             {/* Slice to show only first 6 images to avoid overcrowding */}
             {[...images1, ...images2].slice(0, 6).map((src, i) => (
                <div key={i} className="break-inside-avoid">
                  <img 
                    src={src} 
                    className="w-full rounded-[16px] shadow-sm object-cover animate-fadeUp"
                    style={{ animationDelay: `${i * 0.05}s` }}
                    alt="Inspiration"
                  />
                </div>
             ))}
           </div>
           
           {/* Overlay to ensure text readability on top of images */}
           <div className="absolute inset-0 bg-white/40 pointer-events-none" />
        </div>


        {/* --- DESKTOP LAYOUT: The Wave (Hidden on Mobile) --- */}
        <div className={`
          hidden md:flex
          lg:flex gap-4 pt-[450px]
          z-10
          ${isChanging ? "animate-fadeDown" : "animate-fadeUp"}
        `}>
          {images1.map((src, i) => {
            if (i < 4) topPadding += 80;
            else topPadding -= 80;

            return (
              <div
                key={i}
                className="flex flex-col gap-4"
                style={{ marginTop: `${topPadding}px` }}
              >
                <img
                  src={src}
                  className={`w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp shadow-xl`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                  alt=""
                />
                <img
                  src={images2[i]}
                  className={`w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp shadow-xl`}
                  style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
                  alt=""
                />
              </div>
            );
          })}
        </div>
      </>
    );
  }

}

export default WelcomePage;