import React from 'react'
import { useRef, useState, useEffect } from "react";

// import Porsche from "../assets/porsche.jpg"


function PostCard({ title, image}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState("121px");
    const hasRun = useRef(false);

    // 🔹 Uruchomi się po pierwszym renderze (gdy element już istnieje)
    useEffect(() => {
        if (hasRun.current) return; // 👈 jeśli już się uruchomił, nie rób nic
        hasRun.current = true;

        if (h3Ref.current) {
            const size = calculateFontSize(h3Ref.current);
            setFontSize(size);
        }
    },[] ); 
    console.log("----------------")
    function calculateFontSize(element) {
        const x = element.offsetWidth;
        const y = element.offsetHeight;

        let text, longest, wordCount;
        [text, longest, wordCount] = splitWords(element.innerText);

        element.innerText = text;
        console.log(text)
        // Dynamiczne dopasowanie czcionki
        const size = x / longest + 20;
        return Math.min(size, y * 0.6) + "px";
    }


    return (
        <div className="w-[340px] h-[450px] bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden">
            <h3 ref={h3Ref} className="w-full h-full flex text-center break-words items-center justify-center
                font-Outfit font-extrabold text-[#00000000] 
                 bg-cover bg-center bg-clip-text" style={{fontSize: fontSize, lineHeight:"75%", 
                backgroundImage:`url(${image})`}}>
            {title}
            </h3>
        </div>

  );
}


function splitWords(text) {
  const words = text.trim().split(/\s+/);
  let transformedWords = [];
  let maxLength = 0;
  let wordCount = 0;

  function splitSmart(word) {
    // 🔹 Nie dziel słów z cyframi (np. "911", "M3", "GT3RS")
    if (/\d/.test(word)) return [word];

    const len = word.length;

    if (len === 1) return [word]; // pojedyncza litera
    if (len === 2) return splitWord(word, 2); // zawsze dziel
    if (len <= 4) return splitWord(word, 2);
    if (len <= 9) return splitWord(word, 3);
    return splitWord(word, 4); // max 4 części
  }

  // 🔹 dzieli na N części, pierwsze dłuższe jeśli nie równo
  function splitWord(word, parts) {
    const len = word.length;
    const base = Math.floor(len / parts);
    let remainder = len % parts;

    const segments = [];
    let index = 0;

    for (let i = 0; i < parts; i++) {
      const partLen = base + (remainder > 0 ? 1 : 0);
      remainder = Math.max(0, remainder - 1);

      segments.push(word.slice(index, index + partLen));
      index += partLen;
    }

    // usuń puste części
    return segments.filter(Boolean);
  }

  transformedWords = words.map((word) => {
    const parts = splitSmart(word);
    parts.forEach((p) => {
      maxLength = Math.max(maxLength, p.length);
      wordCount++;
    });
    return parts.join(" ");
  });

  return [transformedWords.join(" "), maxLength, wordCount];
}



export default PostCard;