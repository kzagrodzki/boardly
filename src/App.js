import React from "react";

import PostCard from "./components/postCard";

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
