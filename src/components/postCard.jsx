import React, { useRef, useState, useEffect } from "react";
import calculateFontSize from './calculateFontSize';

const baseWidth=600; 

const sizeCache = new Map();

function PostCard({ title, image }) {
    const cardRef = useRef(null);
    const [scale, setScale] = useState(1);
    const [imgRatio, setImgRatio] = useState(null); 
    
    useEffect(() => {
      if (!image) return;
      const img = new Image();
      img.src = image;
      img.onload = () => {
        setImgRatio(img.height / img.width);
        console.log(img.height / img.width)
      };
    }, [image]);


    let fontSize, displayedTitle, baseHeight;

    if (!imgRatio) {
        fontSize = undefined;
        displayedTitle = title.toUpperCase();
        baseHeight = 'auto';
    } else {
        const calculatedHeight = baseWidth * imgRatio;
        const cacheKey = `${title}-${imgRatio}`;

        if (sizeCache.has(cacheKey)) {
            const cached = sizeCache.get(cacheKey);
            fontSize = cached.size + "px";
            displayedTitle = cached.transformedText;
        } else {
            const { size, transformedText } = calculateFontSize(baseWidth, calculatedHeight, title);
            
            sizeCache.set(cacheKey, { size, transformedText });
            
            fontSize = size + "px";
            displayedTitle = transformedText;
        }
        baseHeight = `${calculatedHeight}px`;
    }

    useEffect(() => {
        if (!cardRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setScale(entry.contentRect.width / baseWidth);
            }
        });
        observer.observe(cardRef.current);
        return () => observer.disconnect();
    }, []);

      
    return (
        <div 
        ref={cardRef} 
        className="bg-[#DBDBDB50] flex w-full rounded-[20px] items-center justify-center overflow-hidden cursor-pointer"
        style={{aspectRatio: 1 / (imgRatio || 1.3) }}>
            <h3 
            className="
                text-opacity-70 lg:text-opacity-0
                whitespace-pre-wrap
                lg:hover:text-opacity-100 lg:hover:bg-clip-content
                flex text-center break-words items-center justify-center
                font-Outfit font-extrabold text-[#ffffff] 
                bg-cover bg-center lg:bg-clip-text " 
                 style={{
                     fontSize: fontSize, 
                     lineHeight:'75%', 
                     backgroundImage:`url(${image})`,
                     width: `${baseWidth}px`,
                     height: baseHeight, 
                     transform: `scale(${scale})`,
                     transformOrigin: 'center center',
                     flexShrink: 0 
                 }}>
            {displayedTitle}
            </h3>
        </div>
  );
}

export default React.memo(PostCard);