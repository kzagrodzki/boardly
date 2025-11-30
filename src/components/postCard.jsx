import React from 'react'
import { useRef, useState, useEffect } from "react";
import calculateFontSize from './calculateFontSize';


function PostCard({ title, image, mobile}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const hasRun = useRef(false);

    const [imgRatio, setImgRatio] = useState(null);
    

    useEffect(() => {
      if (!image) return;

      const img = new Image();
      img.src = image;
      img.onload = () => {
        const ratio = img.height / img.width;
        setImgRatio(ratio);
      };

      console.log(imgRatio)
    }, []);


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
        <div className="bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden"
        
        style={mobile ? {width:"100%", aspectRatio: 1 / imgRatio}:{width:'340px', height:340*imgRatio+"px"}}
        >
        
            <h3 ref={h3Ref} 
            className="
           
                text-opacity-70 lg:text-opacity-0


                lg:hover:text-opacity-100 lg:hover:bg-clip-content

                w-full h-full flex text-center break-words items-center justify-center lg:cursor-pointer
                font-Outfit font-extrabold text-[#ffffff] 
                bg-cover bg-center lg:bg-clip-text " 
                 style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
            {title}
            </h3>
        </div>

  );
}

export default PostCard;