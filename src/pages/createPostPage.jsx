import React, { useEffect, useState } from 'react';

import UploadBox from '../components/uploadBox';
import BoardlyLogo from '../components/boardlyLogo';

function CreatePostPage() {
  const tagColor = [
    '#BA6ADA',
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#7363FF',
    '#000000',
    '#B8B8B8',
    '#590978',
  ];
  const [availableColors, setAvailableColors] = useState(tagColor);
  const [triggerError, setTriggerError] = useState(false);
  const [title, setTitle] = useState('title');

  const [tags, setTags] = useState([]);

  const [isOn, setIsOn] = useState(false);

  return (
    <main className="flex min-h-screen w-full flex-col justify-center px-6 pt-24 lg:flex-row lg:items-center">
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-10">
        <div className="flex flex-col items-center">
          <UploadBox title={title.toUpperCase()} isOn={isOn} />
          <Toggle on={isOn} setOn={setIsOn} />
        </div>

        <div className="flex w-[450px] flex-col lg:h-[585px]">
          <input
            onChange={(e) => setTitle(e.target.value)}
            type="text"
            placeholder="Title"
            className="h-16 w-full rounded-[20px] bg-[#EBEBEB] pl-4 font-Outfit text-[24px] font-medium placeholder:text-[#747474] focus:outline-none md:text-[36px]"
          />

          <input
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();

                const value = e.target.value.trim();
                if (!value) return;

                // no available colors
                if (availableColors.length === 0) {
                  setTriggerError(true);
                  setTimeout(() => setTriggerError(false), 500);
                  return;
                }

                // losowanie koloru
                const randomIndex = Math.floor(
                  Math.random() * availableColors.length,
                );
                const color = availableColors[randomIndex];

                // aktualizujemy pulę (zabieramy ten kolor)
                const newAvailable = availableColors.filter(
                  (_, i) => i !== randomIndex,
                );
                setAvailableColors(newAvailable);

                // dodajemy tag z tym kolorem
                setTags([...tags, { name: value, color }]);

                e.target.value = '';
              }
            }}
            type="text"
            placeholder="Tags"
            className={`mt-6 h-16 rounded-[20px] border-red-700 bg-[#EBEBEB] pl-4 font-Outfit text-[24px] font-medium placeholder:text-[#747474] focus:outline-none md:text-[36px] ${triggerError ? 'animate-pulseRed' : ''}`}
          />
          {true ? (
            <span className="bg-red-600 font-Outfit font-medium text-[#ff0000]">
              Maximum number of tags reached.
            </span>
          ) : null}
          <div className="mb-2 mt-6 flex flex-wrap gap-3">
            {tags.map((tag, index) => (
              <Tag
                key={index}
                tagName={tag.name}
                color={tag.color}
                i={index}
                onRemove={(index) => {
                  const removedTag = tags[index];

                  setTags(tags.filter((_, idx) => idx !== index));

                  // kolor wraca do puli
                  setAvailableColors([...availableColors, removedTag.color]);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function Tag({ tagName, color, onRemove, i }) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="flex items-center gap-3 rounded-[10px] px-4 py-2 font-Outfit text-[18px] font-bold text-white md:text-[26px]"
    >
      {tagName}
      <img
        src="/icons/removeTag.svg"
        className="w-6 cursor-pointer hover:opacity-70 md:w-8"
        onClick={() => onRemove(i)}
      />
    </span>
  );
}

function Toggle({ on, setOn }) {
  return (
    <div
      onClick={() => setOn(!on)}
      className={`flex h-9 w-16 cursor-pointer items-center rounded-[20px] px-1 transition-colors duration-300 ${on ? 'bg-[#620a85]' : 'bg-[#EBEBEB]'} `}
    >
      <div
        className={`aspect-square h-7 rounded-full bg-white transition-all duration-300 ${on ? 'translate-x-7' : 'translate-x-0'} `}
      ></div>
    </div>
  );
}

export default CreatePostPage;
