import React from 'react'

import profilePic from "../assets/profilePic.jpg";
import notificationIcon from "../assets/notificationsIcon.png";
import heartWhite from "../assets/heartWhite.svg";


function PostPage({ title, image}) {

        return (
        <div className="w-full h-full">
            <main className="mt-8 flex flex-col justify-center items-center align-center ">
                <div className='flex flex-col items-end'>
                    <div className='fixed flex flex-row justify-end top-25 p-1'>
                        <span className='text-white text-[52px] font-Outfit font-semibold'>521</span>
                        <img src={heartWhite} className='h-20'/>
                    </div>

                    <img src={image} className="h-[700px] rounded-[20px]"/>

                    <div className='font-Outfit flex-col flex self-start items-start text-[52px] leading-[80%] mt-2'>
                        <span className='font-bold'>{title}</span>                                        
                        <span className='font-light'>@mlodziak</span>
                    </div>
                </div>
            </main>
        </div>
    );
}



export default PostPage;