 export default function calculateFontSize(element) {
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