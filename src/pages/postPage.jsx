import React, {useMemo, useState} from 'react'

import heartRed from "../assets/heartRed.svg";
import heartBlack from "../assets/heartBlack.svg";

import PostCard from '../components/postCard';

import m3 from "../assets/m3.jpg";
import madagaskar from "../assets/madagaskar.jpg";
import malaga from "../assets/malaga.jpg";
import supreme from "../assets/supreme.jpg";
import countach from "../assets/countach.jpg";
import wlochy from "../assets/wlochy.jpg";
import porsche from "../assets/porsche.jpg";
import wlochy3 from "../assets/wlochy3.jpg";

import useDeviceType from "../components/deviceType";


function PostPage({ title, image}) {

    const [displayedHeart, setDisplayedLike]=useState(heartBlack)

    const items = [
        { title: "PORSCHE 911", image: porsche },
        { title: "M3", image: m3 },
        { title: "MALAGA", image: malaga },
        { title: "SUPREME", image: supreme },
        { title: "WŁOCHY", image: wlochy },
        { title: "COUNTACH", image: countach },
        { title: "MADAGASKAR", image: madagaskar },
        { title: "WŁOCHY", image: wlochy3 },
    ];

    const itemTest=items[1]

    const deviceType=useDeviceType()

    const columnsData = useMemo(() => {
        const numColumns = deviceType === "mobile" ? 2 : deviceType==="tablet"? 3 : 5;
        const cols = Array.from({ length: numColumns }, () => []);

        items.forEach((item, i) => {
        cols[i % numColumns].push(item);
        });
        
        return cols;
    }, [deviceType]);


    function ToggleLike(){
        if(displayedHeart==heartBlack){
            setDisplayedLike(heartRed)
        }else{
            setDisplayedLike(heartBlack)
        }
    }

        return (
        <main className="w-full">
            <div className='flex flex-col min-h-[55vh] lg:min-h-0 items-center justify-between pt-2 lg:pt-20'>
                <div className='flex flex-col items-center px-2 lg:px-0 gap-y-2'>

                    <img src={itemTest.image} className="
                    max-h-[67.5vh] 
                    lg:max-w-none lg:h-[700px] 
                    rounded-[20px]"/>

                    <div className='bg-[#EBEBEB] rounded-[20px] w-full min-w-[85vw] lg:min-w-80 lg:gap-x-24 p-4 lg:p-6 font-Outfit flex-row flex justify-between items-center text-[25px] lg:text-[36px] leading-[80%] '>
                        <div className='flex flex-col'>
                            <span className='font-bold'>{itemTest.title}</span>                                        
                            <span className='font-light cursor-pointer'>@mlodziak</span>
                        </div>
                        <div className='flex flex-row items-center'>
                            <span className='font-semibold'>521</span>
                            <img src={displayedHeart} onClick={ToggleLike} className='h-11 cursor-pointer'/>
                        </div>
                    </div>
                </div>

            </div>
            <div className='mt-1 flex flex-wrap justify-center gap-x-3 px-6 rounded-t-[20px]'>
                <div className='w-full flex flex-col my-3 lg:mt-11 lg:mb-6 items-center '>
                    <span className='font-Outfit font-medium text-[30px] lg:text-[40px]'>Podobne posty:</span>
                </div>
                {columnsData.map((columnItems, colIndex) => (
                    <div key={colIndex} className="flex flex-1 w-0 lg:max-w-[320px] flex-col gap-y-3">
                        {columnItems.map((item, i) => (
                        <PostCard key={i} {...item} deviceType={deviceType}/>
                        ))}
                    </div>
                ))}
            </div>
        </main>
    );
}




export default PostPage;