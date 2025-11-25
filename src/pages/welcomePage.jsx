


function importAll(r) {
  return r.keys().map(r);
}

const images1 = importAll(
  require.context('/public/welcomePage/podroze/1', false, /\.(png|jpe?g|svg)$/)
);

const images2 = importAll(
  require.context('/public/welcomePage/podroze/2', false, /\.(png|jpe?g|svg)$/)
);


function WelcomePage(){
    let topPadding=0;

    return (
        <>
        <header className="w-full h-[100px] bg-white flex flex-row justify-between items-center px-8 fixed">
            <h1 className="font-Outfit text-[#9442B4] text-[38px] font-semibold">
                Board
                <span className="font-thin">ly</span>
                </h1>
            <div className="flex gap-4">
                <button className="bg-[#9442B4] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
                    Zaloguj się
                </button>
                <button className="bg-[#747474] text-white font-Outfit font-bold text-[20px] rounded-[10px] px-5 py-[10px]">
                    Zarejestruj się
                </button>
            </div>
        </header>
        <main className="h-[300vh] ">
            <div className="h-screen flex flex-col justify-center items-center overflow-clip">
                
                <div className="flex flex-col justify-center items-center absolute top-32" >
                    <h1 className="font-Outfit font-semibold text-[81px] m-0 leading-none">Znajdź inspirację na</h1>
                    <h1 className="font-Outfit font-semibold text-[#3CC4FE] text-[81px] m-0 leading-none">wyjazd za granicę</h1>
                </div>

                <div className="flex gap-4 pt-[450px] ">
                {images1.map((src, i) => {
                    if(i<4){
                    topPadding += 80;
                    }else{
                    topPadding -= 80;
                    }
                    return(
                        <div className="flex flex-col gap-4"  style={{ marginTop: `${topPadding}px` }} >
                            <img key={i} src={src} className="w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp"
                                style={{ animationDelay: `${i * 0.12}s` }}/>
                            <img key={i+7} src={images2[i]} className="w-[250px] h-[333px] rounded-[20px] opacity-0 animate-fadeUp" 
                                style={{ animationDelay: `${i * 0.12+0.12}s` }}/>
                        </div>
                        );
                })}
                </div>
            </div>
        </main>
        </>
    );
}


export default WelcomePage;