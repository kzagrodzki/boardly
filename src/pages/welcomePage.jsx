import { useState, useEffect, useRef } from "react";

import discover1 from '../../src/assets/welcomePage/grid/discover/discover1.jpg';
import discover2 from '../../src/assets/welcomePage/grid/discover/discover2.jpg';
import discover3 from '../../src/assets/welcomePage/grid/discover/discover3.jpg';
import discover4 from '../../src/assets/welcomePage/grid/discover/discover4.jpg';

import save1 from '../../src/assets/welcomePage/grid/save/save1.jpg';
import save2 from '../../src/assets/welcomePage/grid/save/save2.jpg';
import save3 from '../../src/assets/welcomePage/grid/save/save3.jpg';
import save4 from '../../src/assets/welcomePage/grid/save/save4.jpg';



function importAll(r) {
  return r.keys().map(r);
}

const travel1 = importAll(require.context('/src/assets/welcomePage/background/podroze/1', false, /\.(png|jpe?g|svg)$/));
const travel2 = importAll(require.context('/src/assets/welcomePage/background/podroze/2', false, /\.(png|jpe?g|svg)$/));

const home1 = importAll(require.context('/src/assets/welcomePage/background/dom/1', false, /\.(png|jpe?g|svg)$/));
const home2 = importAll(require.context('/src/assets/welcomePage/background/dom/2', false, /\.(png|jpe?g|svg)$/));

const food1 = importAll(require.context('/src/assets/welcomePage/background/jedzenie/1', false, /\.(png|jpe?g|svg)$/));
const food2 = importAll(require.context('/src/assets/welcomePage/background/jedzenie/2', false, /\.(png|jpe?g|svg)$/));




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
  }
];



function WelcomePage() {
  let topPadding = 0;

  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  

  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1); // 1 prawo, -1 lewo

  const activeCategoryRef = useRef(activeCategory);



  const { title, images1, images2, categoryColor } = categories[activeCategory];


  //ladowanie zdjęć
  useEffect(() => {
    const allImages = [
      ...travel1, ...travel2,
      ...home1, ...home2,
      ...food1, ...food2,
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

  
  //autoslide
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
        let next = prev === 2 ? 0 : prev + 1;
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

      <header className="w-full h-[100px] bg-white flex flex-row justify-between items-center px-8 fixed z-50">
        <h1 className="font-Outfit text-[#8B0FBC] text-[38px] font-semibold">
          Board
          <span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-4">
          <button className="bg-[#8B0FBC] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="">

        <div className="h-screen flex flex-col justify-center items-center overflow-clip">

          <div className="
            z-20 flex flex-col items-center 
            justify-between
            h-[calc(100vh-128px)]
            absolute top-32
            w-full
          ">

            {/* top section container */}
            <div className="flex flex-col w-[1000px] items-center">
              <h1 className="font-Outfit font-semibold text-[81px] leading-none">
                Znajdź inspirację na
              </h1>

              <h1
                className={`font-Outfit font-semibold text-[81px] leading-none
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

              <div className="flex flex-row justify-between mt-6 w-48">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className={`rounded-full w-6 h-6 cursor-pointer transition-all duration-300 focus:outline-none hover:scale-125`}
                    style={{
                      backgroundColor:
                        activeCategory === i ? categoryColor : "#DBDBDB",
                    }}
                  />
                ))}
              </div>
            </div>

              <div className="font-Outfit font-bold text-[35px]  
              flex
              justify-center
              pt-56
              pb-2
              w-full 
              transition-all duration-300
              bg-[linear-gradient(to_top,rgba(255,255,255,0.9)_20%,rgba(255,255,255,0)_100%)]

              "
              style={{color: categoryColor}}
            
              >
                <button className="justify-self-end" type="button">Zobacz jak to działa</button>
              </div>

            </div>

          {PhotosBackground()}

        </div>

        <section id="discover-ideas" className="py-20 bg-white px-6 md:px-12 lg:px-24 h-fit">
        <div className="max-w-[1400px] mx-auto justify-between flex flex-col md:flex-row items-center gap-12 lg:gap-24">
            
            {/* Tekst */}
            <div className="md:w-1/2 text-center md:text-left flex flex-col gap-6">
              <h2 className="text-4xl md:text-5xl lg:text-7xl font-Outfit font-bold text-[#8B0FBC] leading-tight">
                Odkrywaj nowe <br/> pomysły
              </h2>
              <p className="text-xl md:text-2xl text-gray-600 font-light max-w-lg mx-auto md:mx-0">
                Przeglądaj tysiące inspiracji kulinarnych, pomysłów na wystrój i wiele innych. Świat 
                jest pełen kolorów – znajdź te swoje.
              </p>
              <div>
              <button className="bg-[#8B0FBC] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
                Zacznij odkrywać
              </button>
              </div>
            </div>

            {/*Grid zdjęć*/}
            <div className="w-fit flex gap-x-8">
              <div className="flex flex-col gap-y-8">
                <img src={discover1} className="w-64 rounded-[20px] "/>
                <img src={discover2} className="w-64 rounded-[20px]"/>
              </div>
              <div className="flex flex-col gap-y-8">
                <img src={discover3} className="w-64 rounded-[20px]"/>
                <img src={discover4} className="w-64 rounded-[20px]"/>
              </div>
            </div>

          </div>
        </section>

        {/* --- SEKCJA 3: ZAPISUJ (Pinterest Style) --- */}
        <section id="save-ideas" className="py-20 bg-[#FFE2EB] px-6 md:px-12 lg:px-24">
          <div className="max-w-[1400px] mx-auto flex flex-col-reverse md:flex-row items-center gap-12 lg:gap-24">
            
            {/*Grid zdjęć*/}
            <div className="w-fit flex gap-x-8 items-end">
              <div className="flex flex-col gap-y-8">
                <img src={save1} className="w-64 rounded-[20px] "/>
                <img src={save2} className="w-64 rounded-[20px]"/>
              </div>
              <div className="flex flex-col gap-y-8">
                <img src={save3} className="w-64 rounded-[20px]"/>
                <img src={save4} className="w-64 rounded-[20px]"/>
              </div>
            </div>

            {/* Tekst */}
            <div className="md:w-1/2 text-center md:text-left flex flex-col gap-6">
              <h2 className="text-4xl md:text-5xl lg:text-7xl font-Outfit font-bold text-[#92101B] leading-tight">
                Zapisuj to, <br/> co ci sie spodoba
              </h2>
              <p className="text-xl md:text-2xl text-gray-600 font-light max-w-lg mx-auto md:mx-0">
              Zbieraj ulubione pomysły na tablicach. Planujesz remont? A może wakacje życia? Uporządkuj swoje marzenia w jednym miejscu.
              </p>
              <div>
              <button className="bg-[#92101B] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
                Zacznij odkrywać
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


  function PhotosBackground(){
  return (
          <div className={
            `flex gap-4 pt-[450px]
              z-10
              ${isChanging? "animate-fadeDown":"animate-fadeUp"}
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
                    className={`w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp`}
                    style={{ animationDelay: `${i * 0.1}s` }}
                    alt=""
                  />
                  <img
                    src={images2[i]}
                    className={`w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp`}
                    style={{ animationDelay: `${i * 0.1+0.3}s` }}
                    alt=""
                  />
                </div>
              );
            })}
          </div>

  );
  }

}


export default WelcomePage;
