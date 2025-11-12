import React from 'react'
import { useRef, useState, useEffect } from "react";


function PostPage({ title, image}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const [hover, setHover] = useState(false);
    const hasRun = useRef(false);



        return (
            <div className="w-[340px] h-[450px] bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden">
                <h3 ref={h3Ref} 
                className="
                    transition-all duration-100 hover:text-opacity-100 hover:bg-clip-content 
                    w-full h-full flex text-center break-words items-center justify-center cursor-pointer
                    font-Outfit font-extrabold text-[#ffffff] text-opacity-0  
                    bg-cover bg-center bg-clip-text " 
                    style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
                {title}
                </h3>
            </div>

    );
}



export default PostPage;