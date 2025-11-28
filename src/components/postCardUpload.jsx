import React from 'react'
import { useRef, useState, useEffect } from "react";
import calculateFontSize from './calculateFontSize';


function PostCardUpload({ title, image, size}) {
  const h3Ref = useRef(null);
  const [fontSize, setFontSize] = useState(null);

  useEffect(() => {
    if (!h3Ref.current) return;

    const newSize = calculateFontSize(h3Ref.current);
    setFontSize(newSize);
  }, []);

  useEffect(() => {
    if (!h3Ref.current) return;

    const newSize = calculateFontSize(h3Ref.current);
    setFontSize(newSize);

    console.log("Recalculated font because title changed");
  }, [title]);
    
    return (
        <div className={`bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden
          ${size?size:"w-[340px] h-[450px]"}
        `}>
            <h3 ref={h3Ref} 
            className="
                w-full h-full flex text-center break-words items-center justify-center cursor-pointer
                font-Outfit font-extrabold text-[#ffffff] text-opacity-0  
                 bg-cover bg-center bg-clip-text " 
                 style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
            {title}
            </h3>
        </div>

  );
}

export default PostCardUpload;