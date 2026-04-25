import { useState, useEffect, useRef } from 'react';
import useDeviceType from '../components/deviceType';
import AuthModal from '../components/AuthModal'; // IMPORT MODALA

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
  const { currentUser } = useAuth();

  const mainRef = useRef(null);
  const isScrolling = useRef(false);
  const currentSection = useRef(0);

  const navigate = useNavigate();

  const intervalRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [isChanging, setIsChanging] = useState(false);
  const [direction, setDirection] = useState(1);
  const activeCategoryRef = useRef(activeCategory);

  // --- NOWE STANY DLA MODALA ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' lub 'signup'

  const { title, images1, images2, categoryColor } = categories[activeCategory];

  // LOGIKA POWOLNEGO PRZEWIJANIA (Tylko Desktop)
  const handleWheel = (e) => {
    if (window.innerWidth < 1024) return;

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

      setTimeout(() => {
        isScrolling.current = false;
      }, 1000);
    }
  };

  const scrollToDiscover = () => {
    if (isScrolling.current) return;

    const sections = mainRef.current.querySelectorAll('.snap-section');
    // Sekcja "Discover new ideas" to zawsze indeks 1
    const discoverSection = sections[1];

    if (discoverSection) {
      isScrolling.current = true;
      currentSection.current = 1; // Ustawiamy licznik na drugą sekcję

      discoverSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      // Blokada kółka myszy na czas trwania animacji (1 sekunda)
      setTimeout(() => {
        isScrolling.current = false;
      }, 1000);
    }
  };

  useEffect(() => {
    if (currentUser) {
      navigate('/home', { replace: true });
    }
  }, [currentUser, navigate]);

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

  // --- FUNKCJE OTWIERAJĄCE MODAL ---
  const openLogin = () => {
    setAuthMode('login');
    setIsModalOpen(true);
  };

  const openSignup = () => {
    setAuthMode('signup');
    setIsModalOpen(true);
  };

  return (
    <>
      {!loaded && <div />}

      {/* --- KOMPONENT MODALA --- */}
      <AuthModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialMode={authMode}
      />

      <header className="fixed top-0 z-50 flex h-20 w-full flex-row items-center justify-end px-4 lg:px-8">
        <div className="flex gap-2 lg:gap-4">
          <button
            onClick={openLogin}
            className="rounded-[10px] bg-[#620a85] px-4 py-2 font-Outfit text-[16px] font-bold text-white transition-colors hover:bg-[#50086c] lg:px-5 lg:py-[10px] lg:text-[20px]"
          >
            Log In
          </button>
          <button
            onClick={openSignup}
            className="rounded-[10px] bg-[#bbbbbb] px-4 py-2 font-Outfit text-[16px] font-bold text-white transition-colors hover:bg-[#a0a0a0] lg:px-5 lg:py-[10px] lg:text-[20px]"
          >
            Create Account
          </button>
        </div>
      </header>

      <main
        ref={mainRef}
        onWheel={handleWheel}
        className="h-screen scroll-smooth lg:overflow-hidden"
      >
        {/* SEKCJA 1 */}
        <div className="snap-section relative flex h-screen w-full flex-col items-center justify-center overflow-hidden">
          <div className="absolute top-32 z-20 flex h-[calc(100vh-128px)] w-full flex-col items-center justify-between">
            <div className="flex w-full max-w-[1000px] flex-col items-center px-4 text-center">
              <h1 className="font-Outfit text-[34px] font-semibold leading-none sm:text-6xl lg:text-[81px]">
                Find inspiration for
              </h1>
              <h1
                className={`font-Outfit text-[34px] font-semibold leading-none sm:text-6xl lg:text-[81px] ${isChanging ? (direction === 1 ? 'animate-slideOutRight' : 'animate-slideOutLeft') : direction === 1 ? 'animate-slideInLeft' : 'animate-slideInRight'}`}
                style={{ color: categoryColor }}
              >
                {title}
              </h1>
              <div className="mt-3 flex w-32 flex-row justify-between md:mt-6 md:w-48">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    onClick={() => handleCategoryChange(i)}
                    className="aspect-square w-3 cursor-pointer rounded-full transition-all hover:scale-125 sm:w-4 md:w-6"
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
              <button
                onClick={scrollToDiscover}
                className="hidden justify-self-end lg:flex"
                type="button"
              >
                See how it works
              </button>
            </div>
          </div>

          {PhotosBackground()}
        </div>

        {/* SEKCJA 2 */}
        <section className="snap-section flex min-h-screen w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-24">
          <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-12 sm:flex-row lg:gap-24">
            <div className="flex flex-col gap-6 text-center md:w-1/2 md:text-left">
              <h2 className="font-Outfit text-4xl font-bold leading-tight text-[#620a85] md:text-5xl lg:text-7xl">
                Discover new <br /> ideas
              </h2>
              <p className="mx-auto max-w-lg text-lg font-light text-gray-600 md:mx-0 md:text-2xl">
                Unlock your creative potential with our curated collection of
                visuals. From the perfect color palette for your living room to
                gourmet dishes that delight the senses—browse thousands of ideas
                designed to spark your imagination and elevate your lifestyle.
              </p>
              <button
                onClick={() => navigate('/home')}
                className="w-full rounded-[10px] bg-[#620a85] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white transition-colors hover:bg-[#7a0da3] sm:w-fit"
              >
                Start exploring
              </button>
            </div>
            <div className="flex w-fit gap-x-2 sm:gap-x-4 lg:gap-x-8">
              <div className="flex flex-col gap-y-2 sm:gap-y-4 lg:gap-y-8">
                <img
                  src={discover1}
                  className="w-[42vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
                <img
                  src={discover2}
                  className="w-[42vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
              </div>
              <div className="flex flex-col gap-y-2 sm:gap-y-4 lg:gap-y-8">
                <img
                  src={discover3}
                  className="w-[42vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
                <img
                  src={discover4}
                  className="w-[42vw] rounded-[20px] sm:w-[25vw] lg:w-64"
                  alt=""
                />
              </div>
            </div>
          </div>
        </section>

        {/* SEKCJA 3 */}
        <section className="snap-section flex min-h-screen w-full items-center bg-[#FFE2EB] px-6 py-20 md:px-12 lg:px-24">
          <div className="mx-auto flex max-w-[1400px] flex-col-reverse items-center gap-12 md:flex-row lg:gap-24">
            <div className="flex w-fit items-end gap-x-2 lg:gap-x-8">
              <div className="flex flex-col gap-y-2 lg:gap-y-8">
                <img
                  src={save1}
                  className="w-[42vw] rounded-[20px] sm:w-56 lg:w-64"
                  alt=""
                />
                <img
                  src={save2}
                  className="w-[42vw] rounded-[20px] sm:w-56 lg:w-64"
                  alt=""
                />
              </div>
              <div className="flex flex-col gap-y-2 lg:gap-y-8">
                <img
                  src={save3}
                  className="w-[42vw] rounded-[20px] sm:w-56 lg:w-64"
                  alt=""
                />
                <img
                  src={save4}
                  className="w-[42vw] rounded-[20px] sm:w-56 lg:w-64"
                  alt=""
                />
              </div>
            </div>
            <div className="flex flex-col gap-6 text-center md:w-1/2 md:text-left">
              <h2 className="font-Outfit text-4xl font-bold leading-tight text-[#92101B] md:text-5xl lg:text-7xl">
                Save what catches <br />
                your eye
              </h2>
              <p className="mx-auto max-w-lg text-lg font-light text-gray-600 md:mx-0 md:text-2xl">
                Build the life you’ve always wanted. Save images that speak to
                your soul and organize your future plans in one convenient
                place.
              </p>
              <div>
                <button
                  onClick={() => navigate('/home')}
                  className="w-full rounded-[10px] bg-[#92101B] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white transition-colors hover:bg-[#7d0e17] sm:w-fit"
                >
                  Start exploring
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="snap-section relative flex h-screen w-full flex-col justify-between overflow-x-clip bg-white px-6 pt-20 sm:px-12 lg:px-24">
          <div className="pointer-events-none absolute -left-32 bottom-20 h-96 w-96 rounded-full bg-[#e60023]/5 blur-3xl lg:h-[500px] lg:w-[500px]"></div>
          <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-[#620a85]/5 blur-3xl lg:h-[500px] lg:w-[500px]"></div>

          <section className="z-10 mx-auto flex w-full max-w-[1000px] flex-grow flex-col justify-center text-center">
            <div className="flex flex-col gap-8">
              <a
                href="https://github.com/kzagrodzki/boardly"
                target="_blank"
                rel="noopener noreferrer"
                className="font-Outfit text-6xl font-bold tracking-tight text-gray-900 transition-colors duration-300 hover:text-[#620a85] lg:text-9xl"
              >
                Boardly.
              </a>

              <p className="mx-auto max-w-2xl text-lg font-light leading-relaxed text-gray-600 lg:text-2xl">
                A conceptual application inspired by{' '}
                <a
                  className="font-medium text-[#e60023] transition-opacity hover:opacity-80"
                  href="https://www.pinterest.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Pinterest
                </a>
                .
                <br />
                Built from scratch with{' '}
                <span className="font-medium text-gray-900">
                  React, Tailwind CSS
                </span>{' '}
                and <span className="font-medium text-gray-900">Firebase</span>.
              </p>

              <div className="mt-4">
                <a
                  href="https://github.com/kzagrodzki"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-Outfit text-lg font-medium text-gray-400 transition-colors hover:text-[#620a85]"
                >
                  Made by @kzagrodzki
                </a>
              </div>
            </div>
          </section>

          <footer className="z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-4 border-t border-gray-100 py-6 font-Outfit text-xs text-gray-400 sm:text-sm md:flex-row">
            <p>&copy; {new Date().getFullYear()} Kacper Zagrodzki.</p>
            <p className="text-center md:text-right">
              Imagery sourced from{' '}
              <a
                href="https://www.pexels.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-gray-600"
              >
                Pexels
              </a>
              ,{' '}
              <a
                href="https://www.unsplash.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-gray-600"
              >
                Unsplash
              </a>{' '}
              & private collections.
            </p>
          </footer>
        </div>
      </main>
    </>
  );

  function PhotosBackground() {
    const deviceType = useDeviceType();

    // ----------------------------------------------------
    // LOGIKA DLA MOBILE (3 kolumny, 12 zdjęć)
    // ----------------------------------------------------
    if (deviceType === 'mobile') {
      const pool = [];
      for (let k = 0; k < Math.max(images1.length, images2.length); k++) {
        if (images1[k]) pool.push(images1[k]);
        if (images2[k]) pool.push(images2[k]);
      }

      const imagesToShow = pool.slice(0, 12);

      const col1 = imagesToShow.filter((_, i) => i % 3 === 0);
      const col2 = imagesToShow.filter((_, i) => i % 3 === 1);
      const col3 = imagesToShow.filter((_, i) => i % 3 === 2);

      return (
        <div
          className={`absolute bottom-[-2vh] left-0 right-0 z-10 flex h-[65vh] w-full gap-1 px-1 ${isChanging ? 'animate-fadeDown' : 'animate-fadeUp'}`}
        >
          <div className="flex flex-1 flex-col gap-1">
            {col1.map((src, idx) => (
              <img
                key={idx}
                src={src}
                className="w-full rounded-[10px] object-cover"
                alt=""
              />
            ))}
          </div>

          <div className="mt-12 flex flex-1 flex-col gap-1">
            {col2.map((src, idx) => (
              <img
                key={idx}
                src={src}
                className="w-full rounded-[10px] object-cover"
                alt=""
              />
            ))}
          </div>

          <div className="flex flex-1 flex-col gap-1">
            {col3.map((src, idx) => (
              <img
                key={idx}
                src={src}
                className="w-full rounded-[10px] object-cover"
                alt=""
              />
            ))}
          </div>
        </div>
      );
    }

    // ----------------------------------------------------
    // LOGIKA DLA TABLET / DESKTOP (Fala)
    // ----------------------------------------------------
    let topPadding = -90;
    let halfwayPoint = 3;
    if (deviceType !== 'tablet') halfwayPoint = 4;

    return (
      <div
        className={`absolute bottom-[12.5vh] left-0 right-0 z-10 flex h-[50vh] justify-center gap-1 px-1 lg:bottom-[-2vh] lg:h-[60vh] lg:gap-2 lg:px-2 2xl:h-[75vh] ${isChanging ? 'animate-fadeDown' : 'animate-fadeUp'}`}
      >
        {images1.map((src, i) => {
          if (i >= 5 && deviceType === 'tablet') return null;

          if (i < halfwayPoint) topPadding += 90;
          else topPadding -= 90;

          let extraImage = null;
          if (deviceType === 'tablet') {
            if (i === 0) extraImage = images1[5]; // Do 1. kolumny
            if (i === 1) extraImage = images2[5]; // Do 2. kolumny
            if (i === 3) extraImage = images1[6]; // Do 4. kolumny
            if (i === 4) extraImage = images2[6]; // Do 5. kolumny
          }

          return (
            <div
              key={i}
              className="flex flex-col gap-1 lg:gap-2"
              style={{ marginTop: `${topPadding}px` }}
            >
              {/* Pierwsze zdjęcie */}
              <img
                src={src}
                className="animate-fadeUp w-full rounded-[20px] opacity-0"
                style={{ animationDelay: `${i * 0.1}s` }}
                alt=""
              />

              {/* Drugie zdjęcie */}
              <img
                src={images2[i]}
                className="animate-fadeUp w-full rounded-[20px] opacity-0"
                style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
                alt=""
              />

              {/* Trzecie zdjęcie (tylko na tablecie dla odzyskanych grafik) */}
              {extraImage && (
                <img
                  src={extraImage}
                  className="animate-fadeUp w-full rounded-[20px] opacity-0"
                  style={{ animationDelay: `${i * 0.1 + 0.6}s` }}
                  alt=""
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }
}

export default WelcomePage;
