import { useState, useEffect } from "react";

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
    categoryColor: "#3E2412"
  },
  {
    title: "pyszne jedzenie",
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

  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  const { title, images1, images2, categoryColor } = categories[activeCategory];

  useEffect(() => {
    setLoaded(false);

    const allImages = [...images1, ...images2];
    let loadedCount = 0;

    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;

      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === allImages.length) setLoaded(true);
      };
    });

  }, [activeCategory]);


  let topPadding = 0;

  if (!loaded) 
    return(
        <header className="w-full h-[100px] bg-white flex flex-row justify-between items-center px-8 fixed">
        <h1 className="font-Outfit text-[#9442B4] text-[38px] font-semibold">
          Board<span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-4">
          <button className="bg-[#9442B4] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zarejestruj się
          </button>
        </div>
      </header>) ;

  return (
    <>
      <header className="w-full h-[100px] bg-white flex flex-row justify-between items-center px-8 fixed">
        <h1 className="font-Outfit text-[#9442B4] text-[38px] font-semibold">
          Board<span className="font-thin">ly</span>
        </h1>

        <div className="flex gap-4">
          <button className="bg-[#9442B4] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zaloguj się
          </button>
          <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
            Zarejestruj się
          </button>
        </div>
      </header>

      <main className="h-[300vh]">
        <div className="h-screen flex flex-col justify-center items-center overflow-clip">

          <div className="flex flex-col justify-center items-center absolute top-32">
            <h1 className="font-Outfit font-semibold text-[81px] leading-none">
              Znajdź inspirację na
            </h1>

            <h1 className="font-Outfit font-semibold text-[81px] leading-none" style={{ color: categoryColor }}>
              {title}
            </h1>

            <div className="flex flex-row justify-between mt-6 w-64 ">
              {[0, 1, 2, 3].map((i) => (
                    <div
                    key={i}
                    onClick={() => setActiveCategory(i)}
                    className={`rounded-full w-6 h-6 cursor-pointer transition-all`}
                    style={{
                        backgroundColor: activeCategory === i ? categoryColor : "#DBDBDB"
                    }}
                    />
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-[450px]">
            {images1.map((src, i) => {
              if (i < 4) topPadding += 80;
              else topPadding -= 80;

              return (
                <div key={i} className="flex flex-col gap-4" style={{ marginTop: `${topPadding}px` }}>
                  <img
                    src={src}
                    className="w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                  <img
                    src={images2[i]}
                    className="w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp"
                    style={{ animationDelay: `${i * 0.1 + 0.1}s` }}
                  />
                </div>
              );
            })}
          </div>

        </div>
      </main>
    </>
  );
}

export default WelcomePage;
