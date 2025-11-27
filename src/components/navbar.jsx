import React from 'react';
import profilePic from "../assets/profilePic.jpg";
import notificationIcon from "../assets/notificationsIcon.png";    

function Navbar() {
    return (
    <header className="w-full h-16 bg-white flex items-center justify-between px-9 rounded-b-3xl fixed z-50">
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
    );
}

export default Navbar;