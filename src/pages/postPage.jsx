import React from 'react'

import heartWhite from "../assets/heartWhite.svg";

import PostCard from '../components/postCard';

import m3 from '../assets/m3.jpg'


function PostPage({ title, image}) {

        return (
        <main className="w-full">
            <div className='flex flex-col items-center justify-between  pt-20'>
                <div className='flex flex-col items-end'>
                    <div className='absolute flex flex-row justify-end top-25 p-1 z-0'>
                        <span className='text-white text-[52px] font-Outfit font-semibold'>521</span>
                        <img src={heartWhite} className='h-20'/>
                    </div>

                    <img src={image} className="h-[600px] rounded-[20px]"/>

                    <div className='font-Outfit flex-col flex self-start items-start text-[52px] leading-[80%] mt-2'>
                        <span className='font-bold'>{title}</span>                                        
                        <span className='font-light'>@mlodziak</span>
                    </div>
                </div>
                <div className='w-full flex flex-col pt-4 px-9'>
                    {/* <img src="/icons/arrowDownWhite.svg" /> */}
                    <span className='font-Outfit font-bold text-[40px]'>Podobne posty:</span>
                </div>
            </div>
            <div className='mt-8 flex flex-wrap gap-8 px-9'>
                <PostCard title={"PORSCHE 911"} image={m3} />
                <PostCard title={"M3"} image={m3} />
                <PostCard title={"MALAGA"} image={m3} />
                <PostCard title={"SUPREME"} image={m3} />
                <PostCard title={"WŁOCHY"} image={m3} />
                <PostCard title={"COUNTACH"} image={m3} />
                <PostCard title={"MADAGASKAR"} image={m3} />
            </div>
        </main>
    );
}



export default PostPage;