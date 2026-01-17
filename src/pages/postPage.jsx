import React, { useMemo, useState } from 'react';

import heartRed from '../assets/heartRed.svg';
import heartBlack from '../assets/heartBlack.svg';

import PostCard from '../components/postCard';

import m3 from '../assets/m3.jpg';
import madagaskar from '../assets/madagaskar.jpg';
import malaga from '../assets/malaga.jpg';
import supreme from '../assets/supreme.jpg';
import countach from '../assets/countach.jpg';
import wlochy from '../assets/wlochy.jpg';
import porsche from '../assets/porsche.jpg';
import wlochy3 from '../assets/wlochy3.jpg';

import useDeviceType from '../components/deviceType';

function PostPage({ title, image }) {
  const [displayedHeart, setDisplayedLike] = useState(heartBlack);

  const items = [
    { title: 'PORSCHE 911', image: porsche },
    { title: 'M3', image: m3 },
    { title: 'MALAGA', image: malaga },
    { title: 'SUPREME', image: supreme },
    { title: 'WŁOCHY', image: wlochy },
    { title: 'COUNTACH', image: countach },
    { title: 'MADAGASKAR', image: madagaskar },
    { title: 'WŁOCHY', image: wlochy3 },
  ];

  const itemTest = items[1];

  const deviceType = useDeviceType();

  const columnsData = useMemo(() => {
    const numColumns =
      deviceType === 'mobile' ? 2 : deviceType === 'tablet' ? 3 : 5;
    const cols = Array.from({ length: numColumns }, () => []);

    items.forEach((item, i) => {
      cols[i % numColumns].push(item);
    });

    return cols;
  }, [deviceType]);

  function ToggleLike() {
    if (displayedHeart == heartBlack) {
      setDisplayedLike(heartRed);
    } else {
      setDisplayedLike(heartBlack);
    }
  }

  return (
    <main className="w-full pb-20 lg:pb-8">
      <div className="flex min-h-[55vh] flex-col items-center justify-between pt-2 lg:min-h-0 lg:pt-20">
        <div className="flex flex-col items-center gap-y-2 px-2 lg:px-0">
          <img
            src={itemTest.image}
            className="max-h-[67.5vh] rounded-[20px] lg:h-[700px] lg:max-w-none"
          />

          <div className="flex w-full min-w-[85vw] flex-row items-center justify-between rounded-[20px] bg-[#EBEBEB] p-4 font-Outfit text-[25px] leading-[80%] lg:min-w-80 lg:gap-x-24 lg:p-6 lg:text-[36px]">
            <div className="flex flex-col">
              <span className="font-bold">{itemTest.title}</span>
              <span className="cursor-pointer font-light">@mlodziak</span>
            </div>
            <div className="flex flex-row items-center">
              <span className="font-semibold">521</span>
              <img
                src={displayedHeart}
                onClick={ToggleLike}
                className="h-11 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-1 flex flex-wrap justify-center gap-x-3 rounded-t-[20px] px-6">
        <div className="my-3 flex w-full flex-col items-center lg:mb-6 lg:mt-11">
          <span className="font-Outfit text-[30px] font-medium lg:text-[40px]">
            Podobne posty:
          </span>
        </div>
        {columnsData.map((columnItems, colIndex) => (
          <div
            key={colIndex}
            className="flex w-0 flex-1 flex-col gap-y-3 lg:max-w-[320px]"
          >
            {columnItems.map((item, i) => (
              <PostCard key={i} {...item} deviceType={deviceType} />
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}

export default PostPage;
