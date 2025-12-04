import React, { useState } from "react";
import profilePic from "../assets/profilePic.jpg";
import notificationIcon from "../assets/notificationsIcon.png";

function Navbar() {

  return (
    <header className="w-full h-min fixed bottom-0 lg:top-0 left-0 z-50 bg-white">
      
      <div className="hidden lg:flex items-center justify-between px-6 h-16">
        
        <div className="flex flex-1 items-center gap-6 ">
          <nav className="flex items-center gap-7 font-Outfit text-lg font-medium ">
            <a className="cursor-pointer">Explore</a>
            <a className="cursor-pointer">Create</a>
            <a className="cursor-pointer">Saved</a>
          </nav>
        </div>

        <div className="flex flex-1 justify-center ">
          <input
            type="text"
            placeholder="Search for ideas"
            className="w-[580px] h-11 rounded-[20px] bg-[#EBEBEB] pl-4 
            font-Outfit font-semibold text-[#000000] placeholder:text-[#747474] focus:outline-none"
          />
        </div>


        <div className="flex flex-1 justify-end items-center gap-6">
          <img src={notificationIcon} className="w-7 cursor-pointer" />
          <img src={profilePic} className="w-10 h-10 rounded-full cursor-pointer" />
        </div>
    </div>

{/* mobile navbar */}
      <div className="flex items-center  justify-evenly h-16 lg:hidden">
        <img src="/icons/homeIcon.svg" className="w-8"/>
        <img src="/icons/heartOutline.svg" className="w-8"/>
        <img src="/icons/addIcon.svg" className="w-8"/>
        <img src="/icons/notificationOutline.svg" className="w-8"/>
        <img src={profilePic} className="w-8 h-8 rounded-full" />
      </div>
    </header>
  );
}

export default Navbar;
