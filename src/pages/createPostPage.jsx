import React, { useEffect, useState } from "react";

import UploadBox from "../components/uploadBox";
import BoardlyLogo from '../components/boardlyLogo';



function CreatePostPage() {
    const tagColor=["#BA6ADA","#691A25","#008066","#FF00AA", "#FFD900","#FF5900","#7363FF","#000000","#B8B8B8","#590978"]
    const [availableColors, setAvailableColors] = useState(tagColor);
    const [tagsLimit, setTagsLimit]=useState(false)

    const [x, setX] = useState(window.innerWidth);
    const [prefix, setPrefix] = useState("");

    const [title, setTitle]=useState("")
    const [tags, setTags]=useState([])

    const [isOn, setIsOn] = useState(false);

    useEffect(() => {
    function updatePrefix() {
        const width = window.innerWidth;

        if (width >= 1280) setPrefix("xl");
        else if (width >= 1024) setPrefix("lg");
        else if (width >= 768) setPrefix("md");
        else setPrefix("");
    }

    updatePrefix(); // ustaw od razu przy starcie

    window.addEventListener("resize", updatePrefix);
    return () => window.removeEventListener("resize", updatePrefix);
    }, []);

    useEffect(() => {
    function handleResize() {
        setX(window.innerWidth);

    }
    
    window.addEventListener("resize", handleResize);

    return () => {
        window.removeEventListener("resize", handleResize);
    };
    }, []);
    
    useEffect(() => {
      setTagsLimit(tags.length >= 10);
    }, [tags]);

    return (
    <main className="w-full min-h-screen pt-24 px-6
                     flex flex-col lg:flex-row justify-center lg:items-center">

      
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-10">
        
        <div className="flex flex-col items-center">
            <UploadBox title={title.toUpperCase()} isOn={isOn} />
            <Toggle on={isOn} setOn={setIsOn} />
        </div>


        <div className="flex flex-col w-full max-w-[480px] lg:h-[585px]">
          <input
            onChange={(e) => setTitle(e.target.value)}
            type="text"
            placeholder="Tytuł"
            className="w-full h-16  rounded-[20px] bg-[#EBEBEB] pl-4
            placeholder:text-[#747474]
            text-[24px]  md:text-[36px]
            font-Outfit font-medium focus:outline-none"
          />

          <input
          onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();

            const value = e.target.value.trim();
            if (!value) return;

            // brak dostępnych kolorów → brak dodawania tagów
            if (availableColors.length === 0){
              return;
            } 


            // losowanie koloru
            const randomIndex = Math.floor(Math.random() * availableColors.length);
            const color = availableColors[randomIndex];

            // aktualizujemy pulę (zabieramy ten kolor)
            const newAvailable = availableColors.filter((_, i) => i !== randomIndex);
            setAvailableColors(newAvailable);

            // dodajemy tag z tym kolorem
            setTags([...tags, { name: value, color }]);

            e.target.value = "";
          }
          }}
          type="text"
          placeholder="Tagi"
          // style={{border: tagsLimit&&ta!="" ? "4px solid red" : "none"}}
          className="mt-6 h-16 rounded-[20px] bg-[#EBEBEB] pl-4
            placeholder:text-[#747474]
            text-[24px] md:text-[36px]
            font-Outfit font-medium focus:outline-none"
          />

          <div className="flex flex-wrap gap-3 my-6">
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
          {tagsLimit?(<span className="text-[#ff0000] font-Outfit font-medium">Wpisałeś maksymalną ilość tagów</span>):null}
      </div>
    </div>
    </main>
  );
}




function Tag({ tagName, color, onRemove, i }) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="
        text-white font-Outfit font-bold rounded-[10px]
        px-4 py-2 flex items-center gap-3
        text-[18px] md:text-[26px]
      ">
      {tagName}
      <img
        src="/icons/removeTag.svg"
        className="w-6 md:w-8 cursor-pointer"
        onClick={() => onRemove(i)}
      />
    </span>
  );
}


function Toggle({ on, setOn }) {
  return (
    <div
      onClick={() => setOn(!on)}
      className={`
        w-16 h-9 rounded-[20px] flex items-center px-1 cursor-pointer
        transition-colors duration-300
        ${on ? "bg-[#620a85]" : "bg-[#EBEBEB]"}
      `}
    >
      <div
        className={`
          h-7 aspect-square rounded-full bg-white transition-all duration-300
          ${on ? "translate-x-7" : "translate-x-0"}
        `}
      ></div>
    </div>
  );
}


export default CreatePostPage;
