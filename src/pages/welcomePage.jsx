import { useState, useEffect, useRef } from 'react';

import useDeviceType from '../components/deviceType';

//#region IMAGES IMPORT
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

const travel1 = importAll(
  require.context(
    '/src/assets/welcomePage/background/podroze/1',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);
const travel2 = importAll(
  require.context(
    '/src/assets/welcomePage/background/podroze/2',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);

const home1 = importAll(
  require.context(
    '/src/assets/welcomePage/background/dom/1',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);
const home2 = importAll(
  require.context(
    '/src/assets/welcomePage/background/dom/2',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);

const food1 = importAll(
  require.context(
    '/src/assets/welcomePage/background/jedzenie/1',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);
const food2 = importAll(
  require.context(
    '/src/assets/welcomePage/background/jedzenie/2',
    false,
    /\.(png|jpe?g|svg)$/,
  ),
);

//#endregion

const categories = [
  {
    title: 'your next trip abroad',
    images1: travel1,
    images2: travel2,
    categoryColor: '#3CC4FE',
  },
  {
    title: 'home interior design',
    images1: home1,
    images2: home2,
    categoryColor: '#C1AC8E',
  },
  {
    title: 'sharing your recipes',
    images1: food1,
    images2: food2,
    categoryColor: '#92101B',
  },
];

function WelcomePage() {
  // REFS DLA SCROLLA
  const mainRef = useRef(null);
  const isScrolling = useRef(false);
  const currentSection = useRef(0);

  const intervalRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1);
  const activeCategoryRef = useRef(activeCategory);

  const { title, images1, images2, categoryColor } = categories[activeCategory];

  // LOGIKA POWOLNEGO PRZEWIJANIA
  const handleWheel = (e) => {
    if (isScrolling.current) return;

    const sections = mainRef.current.querySelectorAll('.snap-section');
    let nextIndex = currentSection.current;

    if (e.deltaY > 0) {
      if (currentSection.current < sections.length - 1) nextIndex++;
    } else {
      if (currentSection.current > 0) nextIndex--;
    }

    if (nextIndex !== currentSection.current) {
      isScrolling.current = true;
      currentSection.current = nextIndex;

      sections[nextIndex].scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      // Czas blokady - dopasowany do płynności animacji
      setTimeout(() => {
        isScrolling.current = false;
      }, 1000);
    }
  };

  useEffect(() => {
    const allImages = [
      ...travel1,
      ...travel2,
      ...home1,
      ...home2,
      ...food1,
      ...food2,
    ];
    let loadedCount = 0;
    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === allImages.length) setLoaded(true);
      };
    });
  }, []);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    startInterval();
    return () => stopInterval();
  }, []);

  function startInterval() {
    intervalRef.current = setInterval(() => {
      setActiveCategory((prev) => {
        let next = prev === 2 ? 0 : prev + 1;
        handleCategoryChange(next);
        return prev;
      });
    }, 8000);
  }

  function stopInterval() {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }

  function handleCategoryChange(i) {
    const current = activeCategoryRef.current;
    if (i === current || isChanging) return;
    stopInterval();
    setDirection(i > current ? 1 : -1);
    setIsChanging(true);
    setTimeout(() => setActiveCategory(i), 300);
    setTimeout(() => {
      setActiveCategory(i);
      setIsChanging(false);
      startInterval();
    }, 600);
  }

  return (
    <>
      {!loaded && <div />}

      <header className="fixed top-0 z-50 flex h-20 w-full flex-row items-center justify-end px-8">
        {/* <h1 className="font-Outfit text-[#8B0FBC] text-[38px] font-semibold">
          Board<span className="font-thin">ly</span>
        </h1> */}
        <div className="flex gap-4">
          <button className="rounded-[10px] bg-[#620a85] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white">
            Log In
          </button>
          <button className="rounded-[10px] bg-[#bbbbbb] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white">
            Create Account
          </button>
        </div>
      </header>

      <main
        ref={mainRef}
        onWheel={handleWheel}
        className="h-screen overflow-hidden scroll-smooth"
      >
        {/* SEKCJA 1 */}
        <div className="snap-section relative flex h-screen w-full flex-col items-center justify-center overflow-hidden">
          <div className="absolute top-32 z-20 flex h-[calc(100vh-128px)] w-full flex-col items-center justify-between">
            <div className="flex w-[1000px] flex-col items-center">
              <h1 className="font-Outfit text-5xl font-semibold leading-none sm:text-6xl lg:text-[81px]">
                Find inspiration for
              </h1>
              <h1
                className={`font-Outfit text-5xl font-semibold leading-none sm:text-6xl lg:text-[81px] ${isChanging ? (direction === 1 ? 'animate-slideOutRight' : 'animate-slideOutLeft') : direction === 1 ? 'animate-slideInLeft' : 'animate-slideInRight'}`}
                style={{ color: categoryColor }}
              >
                {title}
              </h1>
              <div className="mt-6 flex w-48 flex-row justify-between">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className="h-6 w-6 cursor-pointer rounded-full transition-all hover:scale-125"
                    style={{
                      backgroundColor:
                        activeCategory === i ? categoryColor : '#DBDBDB',
                    }}
                  />
                ))}
              </div>
            </div>
            <div
              className="flex w-full justify-center bg-[linear-gradient(to_top,rgba(255,255,255,0.9)_20%,rgba(255,255,255,0)_100%)] pb-2 pt-56 font-Outfit text-[35px] font-bold transition-all duration-300"
              style={{ color: categoryColor }}
            >
              <button className="hidden justify-self-end lg:flex" type="button">
                See how it works
              </button>
            </div>
          </div>

          {PhotosBackground()}
        </div>

        {/* SEKCJA 2 */}
        <section className="snap-section flex h-screen w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-24">
          <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-12 sm:flex-row lg:gap-24">
            <div className="flex flex-col gap-6 text-center md:w-1/2 md:text-left">
              <h2 className="font-Outfit text-4xl font-bold leading-tight text-[#8B0FBC] md:text-5xl lg:text-7xl">
                Discover new <br /> ideas
              </h2>

              <p className="mx-auto max-w-lg text-xl font-light text-gray-600 md:mx-0 md:text-2xl">
                Unlock your creative potential with our curated collection of
                visuals. From the perfect color palette for your living room to
                gourmet dishes that delight the senses—browse thousands of ideas
                designed to spark your imagination and elevate your lifestyle.
              </p>

              <button className="w-fit rounded-[10px] bg-[#8B0FBC] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white">
                Start exploring
              </button>
            </div>
            <div className="flex w-fit sm:gap-x-4 lg:gap-x-8">
              <div className="flex flex-col sm:gap-y-4 lg:gap-y-8">
                <img
                  src={discover1}
                  className="w-[45vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
                <img
                  src={discover2}
                  className="w-[45vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
              </div>
              <div className="flex flex-col sm:gap-y-4 lg:gap-y-8">
                <img
                  src={discover3}
                  className="w-[45vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
                <img
                  src={discover4}
                  className="w-[45vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
              </div>
            </div>
          </div>
        </section>

        {/* SEKCJA 3 */}
        <section className="snap-section flex h-screen w-full items-center bg-[#FFE2EB] px-6 py-20 md:px-12 lg:px-24">
          <div className="mx-auto flex max-w-[1400px] flex-col-reverse items-center gap-12 md:flex-row lg:gap-24">
            <div className="flex w-fit items-end gap-x-8">
              <div className="flex flex-col gap-y-8">
                <img src={save1} className="w-64 rounded-[20px]" alt="" />
                <img src={save2} className="w-64 rounded-[20px]" alt="" />
              </div>
              <div className="flex flex-col gap-y-8">
                <img src={save3} className="w-64 rounded-[20px]" alt="" />
                <img src={save4} className="w-64 rounded-[20px]" alt="" />
              </div>
            </div>
            <div className="flex flex-col gap-6 text-center md:w-1/2 md:text-left">
              <h2 className="font-Outfit text-4xl font-bold leading-tight text-[#92101B] md:text-5xl lg:text-7xl">
                Save what catches <br />
                your eye
              </h2>
              <p className="mx-auto max-w-lg text-xl font-light text-gray-600 md:mx-0 md:text-2xl">
                Build the life you’ve always wanted. Save images that speak to
                your soul and organize your future plans in one convenient
                place. From big dreams to small details, never lose a spark of
                inspiration again.
              </p>
              <div>
                <button className="rounded-[10px] bg-[#92101B] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white">
                  Start exploring
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SEKCJA 4 & FOOTER */}
        <div className="snap-section flex h-screen flex-col">
          <section className="flex flex-grow flex-col justify-center bg-white px-6 text-center">
            <div className="mx-auto items-center">
              <p className="mb-12 max-w-2xl text-xl font-light text-gray-500">
                <a
                  className="font-bold text-[#8B0FBC]"
                  href="https://github.com/kzagrodzki/boardly"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Boardly{' '}
                </a>
                is a “Masonry Layout” application inspired by
                <a
                  className="font-bold"
                  href="https://www.pinterest.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {' '}
                  Pinterest.
                </a>
                <br />
                Built with React and Tailwind CSS, with a strong focus on
                rendering optimization and a fully responsive design for a
                seamless experience across all devices. Developed as a
                professional portfolio project, it is hosted on Firebase to
                demonstrate proficiency in cloud infrastructure, real-time data
                handling, and modern deployment workflows.
              </p>
            </div>
          </section>

          <footer className="bg-gray-50 py-5 text-center font-Outfit text-sm text-gray-400">
            <p className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} Boardly made by{' '}
              <a
                className="font-bold"
                href="https://github.com/kzagrodzki"
                target="_blank"
                rel="noopener noreferrer"
              >
                @kzagrodzki
              </a>
            </p>
            <p className="text-sm text-gray-400">
              Photos come from:
              <a
                className="font-bold"
                href="https://www.pexels.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                {' '}
                pexels
              </a>
              <a
                className="font-bold"
                href="https://www.unsplash.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                , unsplash{' '}
              </a>
              and my private collection.
            </p>
          </footer>
        </div>
      </main>
    </>
  );

  function PhotosBackground() {
    const deviceType = useDeviceType();
    let topPadding = -90;

    let halfwayPoint = 4;
    if (deviceType === 'mobile') {
      halfwayPoint = 2;
    } else if (deviceType === 'tablet') {
      halfwayPoint = 3;
    }

    return (
      <div
        className={`z-10 flex h-full gap-1 lg:gap-2 lg:px-2 lg:pt-[20vh] ${isChanging ? 'animate-fadeDown' : 'animate-fadeUp'}`}
      >
        {images1.map((src, i) => {
          if (i >= 3 && deviceType === 'mobile') return null;
          if (i >= 5 && deviceType === 'tablet') return null;
          if (i < halfwayPoint) topPadding += 90;
          else topPadding -= 90;
          return (
            <div
              key={i}
              className="flex flex-col gap-1 lg:gap-2"
              style={{ marginTop: `${topPadding}px` }}
            >
              <img
                src={src}
                className="animate-fadeUp w-full rounded-[20px] opacity-0"
                style={{ animationDelay: `${i * 0.1}s` }}
                alt=""
              />
              <img
                src={images2[i]}
                className="animate-fadeUp w-full rounded-[20px] opacity-0"
                style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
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
