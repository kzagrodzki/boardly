import React from 'react'
import { useRef, useState, useEffect } from "react";
import calculateFontSize from './calculateFontSize';


function PostCard({ title, image, deviceType}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const [displayedTitle, setDisplayedTitle] = useState(title.toUpperCase());

    const [imgRatio, setImgRatio] = useState(null);
    

    useEffect(() => {
      if (!image) return;

      const img = new Image();
      img.src = image;
      img.onload = () => {
        const ratio = img.height / img.width;
        setImgRatio(ratio);
      };

    }, []);

    

    useEffect(() => {
        if (!h3Ref.current || imgRatio == null) return; 

        const { size, transformedText } = calculateFontSize(h3Ref.current, title);
        
        //liczby 20 i 8 zostały wybrane na podstawie analizy wielu słów
        const deviceRelativeSize=(deviceType=="desktop")?16+size:8+size

        console.log(deviceRelativeSize)

        setFontSize(deviceRelativeSize+"px");
        setDisplayedTitle(transformedText); 
        
    }, [imgRatio, deviceType]);

      
    return (
        <div className="bg-[#DBDBDB50] flex w-full rounded-[20px] items-center justify-center overflow-hidden lg:cursor-pointer"
        style={{aspectRatio: 1 / imgRatio}}
        >
      
            <h3 ref={h3Ref} 
            className="
                px-2 lg:px-0
                text-opacity-70 lg:text-opacity-0
                whitespace-pre-wrap

                lg:hover:text-opacity-100 lg:hover:bg-clip-content

                w-full h-full flex text-center break-words items-center justify-center
                font-Outfit font-extrabold text-[#ffffff] 
                bg-cover bg-center lg:bg-clip-text " 
                 style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
            {displayedTitle}
            </h3>
        </div>

  );
}

export default PostCard;