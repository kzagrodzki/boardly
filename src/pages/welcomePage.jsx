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

      <header className="w-full h-[100px] bg-white flex flex-row justify-between items-center px-8 fixed z-50">
        <h1 className="font-Outfit text-[#36004B] text-[38px] font-semibold">
          Board
          <span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-4">
          <button className="bg-[#36004B] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="h-[300vh]">

        <div className="h-screen flex flex-col justify-center items-center overflow-clip">

          <div className="
            z-20 flex flex-col items-center 
            justify-between
            h-[calc(100vh-128px)]
            absolute top-32
            w-full
          ">

            {/* top section container */}
            <div className="flex flex-col items-center">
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

              <div className="flex flex-row justify-between mt-6 w-64 ">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className={`rounded-full w-6 h-6 cursor-pointer transition-all`}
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
        
        <div className="h-screen flex flex-col justify-center items-center overflow-clip bg-blue-600">
        </div>
      </main>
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
