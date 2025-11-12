import React from "react";

import PostCard from "./components/postCard";

import profilePic from "./assets/profilePic.jpg";
import notificationIcon from "./assets/notificationsIcon.png";

import m3 from "./assets/m3.jpg";
import madagaskar from "./assets/madagaskar.jpg";
import malaga from "./assets/malaga.jpg";
import supreme from "./assets/supreme.jpg";
import countach from "./assets/countach.jpg";
import wlochy from "./assets/wlochy.jpg";
import porsche from "./assets/porsche.jpg";

function App() {
  return (
    <div className="w-full h-full">
      <header className="w-full h-16 bg-white flex items-center justify-between px-9 rounded-b-3xl">
        <div className="flex justify-between items-center gap-7">
          <a href="" className="font-Outfit font-medium text-lg">Home</a>
          <a href="" className="font-Outfit font-medium text-lg">Explore</a>
          <a href="" className="font-Outfit font-medium text-lg">Create</a>
        </div>
        <div className="">
          <input
            type="text"
            placeholder="Search for ideas"
            className="w-[586px] h-11 rounded-3xl bg-[#EBEBEB] text-[#747474] pl-4 font-Outfit font-bold focus:text-black focus:outline-none"
          />
        </div>
        <div className="flex-row flex items-center gap-8">
          <img src={notificationIcon} alt="Notifications" className="w-8 h-8" />
          <img src={profilePic} alt="Profile" className="w-12 h-12 rounded-full" />
        </div>
      </header>
      <main className="mt-8 flex justify-center items-center align-center flex-wrap gap-8 px-[300px]">
        <PostCard title={"PORSCHE 911"} image={porsche} />
        <PostCard title={"M3"} image={m3} />
        <PostCard title={"MALAGA"} image={malaga} />
        <PostCard title={"SUPREME"} image={supreme} />
        <PostCard title={"WŁOCHY"} image={wlochy} />
        <PostCard title={"COUNTACH"} image={countach} />
        <PostCard title={"MADAGASKAR"} image={madagaskar} />
      </main>
    </div>
  );
}

export default App;
