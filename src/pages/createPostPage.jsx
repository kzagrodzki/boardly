import React, { useState } from 'react';

import UploadBox from '../components/uploadBox';
// import BoardlyLogo from '../components/boardlyLogo';

function CreatePostPage() {
  const tagColor = [
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#B8B8B8',
  ];
  const [availableColors, setAvailableColors] = useState(tagColor);
  const [triggerError, setTriggerError] = useState(false);
  const [maxTagsUsed, setMaxTagsUsed] = useState(false);

  const [title, setTitle] = useState('');
  const [tags, setTags] = useState([]);

  return (
    <main className="mb-24 flex min-h-screen w-full flex-col px-6 pt-6 lg:mb-0 lg:items-center lg:justify-center lg:pt-24">
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-10">
        <div className="flex flex-col items-center">
          <UploadBox title={title.toUpperCase()} />
        </div>

        <div className="flex flex-col md:h-[480px] lg:h-[585px] lg:w-[450px]">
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
                  setMaxTagsUsed(true);
                  setTimeout(() => setTriggerError(false), 500);
                  return;
                }

                setMaxTagsUsed(false);

                //select random color
                const randomIndex = Math.floor(
                  Math.random() * availableColors.length,
                );
                const color = availableColors[randomIndex];

                // remove selected color from available colors
                const newAvailable = availableColors.filter(
                  (_, i) => i !== randomIndex,
                );
                setAvailableColors(newAvailable);

                // add tag
                setTags([...tags, { name: value, color }]);

                e.target.value = '';
              }
            }}
            type="text"
            placeholder="Tags"
            className={`mt-6 h-16 rounded-[20px] border-red-700 bg-[#EBEBEB] pl-4 font-Outfit text-[24px] font-medium placeholder:text-[#747474] focus:outline-none md:text-[36px] ${triggerError ? 'animate-pulseRed' : ''}`}
          />
          <span
            className={`font-Outfit font-medium text-[#ff0000] lg:pl-1 ${maxTagsUsed ? 'visible' : 'invisible'}`}
          >
            Maximum number of tags reached.
          </span>
          <div className="mt-4 flex flex-wrap gap-1 overflow-auto lg:gap-3">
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

                  setMaxTagsUsed(false);
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <button className="absolute bottom-4 right-4 hidden w-fit rounded-[10px] bg-[#8B0FBC] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white lg:block">
        Create Post
      </button>
      <button className="mx-auto mt-6 w-fit rounded-[10px] bg-[#8B0FBC] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white lg:hidden">
        Create Post
      </button>
    </main>
  );
}

function Tag({ tagName, color, onRemove, i }) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="flex items-center gap-3 rounded-[10px] px-4 py-2 font-Outfit text-[18px] font-bold text-white hover:opacity-70 md:text-[26px]"
    >
      {tagName}
      <img
        src="/icons/removeTag.svg"
        className="w-6 cursor-pointer md:w-8"
        onClick={() => onRemove(i)}
      />
    </span>
  );
}

export default CreatePostPage;
