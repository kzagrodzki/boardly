import React from "react";

import PostCard from "./components/postCard";

import m3 from "./assets/m3.jpg";
import madagaskar from "./assets/madagaskar.jpg";
import malaga from "./assets/malaga.jpg";
import supreme from "./assets/supreme.jpg";
import countach from "./assets/countach.jpg";
import wlochy from "./assets/wlochy.jpg";
import porsche from "./assets/porsche.jpg";

import useDeviceType from "./components/deviceType";

function App() {
  const items = [
  { title: "PORSCHE 911", image: porsche },
  { title: "M3", image: m3 },
  { title: "MALAGA", image: malaga },
  { title: "SUPREME", image: supreme },
  { title: "WŁOCHY", image: wlochy },
  { title: "COUNTACH", image: countach },
  { title: "MADAGASKAR", image: madagaskar }
];

const deviceType=useDeviceType()

const columns =deviceType=="desktop"?3:2;
const col = Array.from({ length: columns }, () => []);

items.forEach((item, i) => {
  col[i % columns].push(item);
});


return (
  <main className="w-full h-full flex justify-center pt-4 lg:pt-24 mb-36">
    <div className="flex  w-full justify-center px-4 lg:px-0 gap-x-4 lg:gap-x-8 ">
      
      {col.map((columnItems, colIndex) => (
        <div key={colIndex} className="flex flex-col gap-y-4 lg:gap-y-8">
          {columnItems.map((item, i) => (
            <PostCard key={i} {...item} mobile={deviceType=="mobile"}/>
          ))}
        </div>
      ))}

    </div>
  </main>
);
}

export default App;
