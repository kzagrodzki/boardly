


function CreatePostPage({ title, image}) {

        return (
        <main className="w-full h-screen flex flex-row justify-center items-center gap-8">
            <div className='flex flex-col justify-center items-center
                            bg-[#EBEBEB] h-[585px] w-[442px] rounded-[20px] '>
                <img src="/icons/uploadIcon.svg" className='w-[128px] aspect-square mt-5'/>
                <span className='text-[#747474] text-[42px] font-Outfit text-center leading-10'>Wybierz plik lub przeciągnij go tutaj</span>
            </div>
            <div className='flex flex-col h-[585px]
                            '>
                <input
                type="text"
                placeholder="Tytuł"
                className="w-[480px] h-20 rounded-[20px] bg-[#EBEBEB]  pl-4 
                placeholder:text-[#747474] text-[42px] font-Outfit font-medium text-black focus:outline-none"
                />
                <input
                type="text"
                placeholder="Tagi"
                className="
                mt-7 mb-8
                w-[480px] h-20 rounded-[20px] bg-[#EBEBEB]  pl-4 
                placeholder:text-[#747474] text-[42px] font-Outfit font-medium text-black focus:outline-none"
                />

                <div className='flex flex-wrap gap-2 w-[480px]'>
                    <Tag text="Samochody" />
                    <Tag text="Sport" />
                    <Tag text="Moda" />
                </div>
                
            </div>
        </main>
    );
}

function Tag({ text }) {
  return (
    <span className="bg-[#ff0000] text-white font-Outfit font-bold text-[30px] rounded-[10px] px-5 py-[10px]
      flex flex-row gap-4 items-center">
      {text}
      <img src="/icons/removeTag.svg" alt="" className="w-8 aspect-square" />
    </span>
  );
}

export default CreatePostPage;