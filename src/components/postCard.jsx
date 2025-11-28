import React from 'react'
import { useRef, useState, useEffect } from "react";
import calculateFontSize from './calculateFontSize';

function PostCard({ title, image, size}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return; 
        hasRun.current = true;

        if (h3Ref.current) {
            const size = calculateFontSize(h3Ref.current);
            // setFontSize(size);
            setFontSize(size);
        }
      },[] ); 



    return (
        <div className={`bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden
          ${size?size:"w-[340px] h-[450px]"}
        `}>
            <h3 ref={h3Ref} 
            className="
                transition-all duration-100 
                hover:text-opacity-100 hover:bg-clip-content 
                w-full h-full flex text-center break-words items-center justify-center cursor-pointer
                font-Outfit font-extrabold text-[#ffffff] text-opacity-0  
                 bg-cover bg-center bg-clip-text " 
                 style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
            {title}
            </h3>
        </div>

  );
}

export default PostCard;