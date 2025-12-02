import React,{useMemo} from "react";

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
  { title: "MADAGASKAR", image: madagaskar },
  { title: "essa co tam xd xd xd", image: madagaskar },
];



const deviceType=useDeviceType()

const columnsData = useMemo(() => {
    const numColumns = deviceType === "mobile" ? 2 : 3;
    const cols = Array.from({ length: numColumns }, () => []);

    items.forEach((item, i) => {
      cols[i % numColumns].push(item);
    });
    
    return cols;
}, [deviceType]);


return (
  <main className="w-full h-full flex justify-center pt-3 lg:pt-24 mb-36">
    <div className="flex  w-full justify-center
    
    gap-x-3 px-3
    lg:px-0  lg:gap-x-8">

      {columnsData.map((columnItems, colIndex) => (
        <div key={colIndex} className="flex flex-1 w-0 lg:flex-none lg:w-auto flex-col gap-y-3 lg:gap-y-8">
            {columnItems.map((item, i) => (
            <PostCard key={i} {...item} deviceType={deviceType}/>
            ))}
        </div>
      ))}

    </div>
  </main>
);
}

export default App;
