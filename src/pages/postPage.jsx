import React from 'react'
import { useRef, useState, useEffect } from "react";

import profilePic from "../assets/profilePic.jpg";
import notificationIcon from "../assets/notificationsIcon.png";
import heartWhite from "../assets/heartWhite.svg";
import heartRed from "../assets/heartRed.svg";

import m3 from "../assets/m3.jpg";

function PostPage({ title, image}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const [hover, setHover] = useState(false);
    const hasRun = useRef(false);



        return (
        <div className="w-full h-full">
            <header className="w-full h-16 bg-white flex items-center justify-between px-9 rounded-b-3xl">
                <div className="flex-1 flex  items-center gap-7">
                    <a href="" className="font-Outfit font-medium text-lg">Home</a>
                    <a href="" className="font-Outfit font-medium text-lg">Explore</a>
                    <a href="" className="font-Outfit font-medium text-lg">Create</a>
                </div>
                <div className="flex-1 flex justify-center">
                    <input
                        type="text"
                        placeholder="Search for ideas"
                        className="w-[586px] h-11 rounded-3xl bg-[#EBEBEB] text-[#747474] pl-4 font-Outfit font-bold focus:text-black focus:outline-none"
                    />
                </div>
                <div className="flex-1 flex items-center justify-end gap-8">
                    <img src={notificationIcon} alt="Notifications" className="w-8 h-8" />
                    <img src={profilePic} alt="Profile" className="w-12 h-12 rounded-full" />
                </div>
            </header>
            <main className="mt-8 flex flex-col justify-center items-center align-center ">
                <div className='flex flex-col items-end'>
                    <div className='fixed flex flex-row justify-end top-25 p-1'>
                        <span className='text-white text-[52px] font-Outfit font-semibold'>521</span>
                        <img src={heartWhite} className='h-20'/>
                    </div>

                    <img src={m3} className="h-[600px] rounded-[20px]"/>

                    <div className='font-Outfit flex-col flex self-start items-start text-[52px] leading-[80%] mt-2'>
                        <span className='font-bold'>M3</span>                                        
                        <span className='font-light'>@mlodziak</span>
                    </div>
                </div>
            </main>
        </div>
    );
}



export default PostPage;