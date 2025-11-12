import React from 'react'
import { useRef, useState, useEffect } from "react";


function PostCard({ title, image}) {
    const h3Ref = useRef(null);
    const [fontSize, setFontSize] = useState();
    const [hover, setHover] = useState(false);
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return; 
        hasRun.current = true;

        if (h3Ref.current) {
            const size = calculateFontSize(h3Ref.current);
            // setFontSize(size);
            setFontSize(size);
        }
      },[] ); 
    function calculateFontSize(element) {
        const x = element.offsetWidth;
        const y = element.offsetHeight;

        let text, longest, wordCount;
        [text, longest, wordCount] = splitWords(element.innerText);

        element.innerText = text;
        console.log(text)
        // Dynamiczne dopasowanie czcionki
        const size = x / longest + 20;
        // return "10000 px";
        return Math.min(size, y * 0.6) + "px";
    }

    function changeFontSize() {
      setHover(!hover);
    }

    return (
        <div className="w-[340px] h-[450px] bg-[#DBDBDB50] rounded-[20px] flex items-center justify-center overflow-hidden">
            <h3 ref={h3Ref} 
            className="
                transition-all duration-100 hover:text-opacity-100 hover:bg-clip-content 
                w-full h-full flex text-center break-words items-center justify-center cursor-pointer
                font-Outfit font-extrabold text-[#ffffff] text-opacity-0  
                 bg-cover bg-center bg-clip-text " 
                 style={{fontSize: fontSize, lineHeight:'75%', backgroundImage:`url(${image})`}}>
            {title}
            </h3>
        </div>

  );
}


function splitWords(text) {
  let words = text.split(" ");
  let transformedWords = [];
  let maxLength = 0;
  let wordCount = 0;

  function splitIntoThree(word) {
    let len = word.length;
    let partLength = Math.ceil(len / 3);
    let part1 = word.slice(0, partLength);
    let part2 = word.slice(partLength, 2 * partLength);
    let part3 = word.slice(2 * partLength);
    return [part1, part2, part3];
  }

  function splitIntoTwo(word) {
    let len = word.length;
    let middle = Math.ceil(len / 2);
    let part1 = word.slice(0, middle);
    let part2 = word.slice(middle);
    return [part1, part2];
  }

  transformedWords = words.map(word => {
    let parts;

    if (words.length == 1) {
      if (word.length < 4) {
        maxLength = Math.max(maxLength, word.length);
        wordCount += 1;
        return word;
      } else {
        parts = splitIntoThree(word);
      }
    } else {
      if (word.length < 4) {
        maxLength = Math.max(maxLength, word.length);
        wordCount += 1;
        return word;
      } else {
        parts = splitIntoTwo(word);
      }
    }
    
    parts.forEach(part => {
      maxLength = Math.max(maxLength, part.length);
    });

    wordCount = parts.length;
    return parts.join(" ");
  });

  return [transformedWords.join(" "), maxLength, wordCount];
}



export default PostCard;