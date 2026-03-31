export default function calculateFontSize(x, y, originalText) {
  let [text, longest, wordCount] = splitWords(originalText);

  const sizeByWidth = x / longest;
  const sizeByHeight = y / wordCount;
  const calculatedSize = Math.min(sizeByWidth, sizeByHeight);

  return {
    size: calculatedSize,
    transformedText: text.toUpperCase(),
  };
}

function splitWords(text) {
  let words = text.split(' ');
  let transformedWords = [];
  let maxLength = 0;
  let wordCount = 0; // Ten licznik musi zbierać sumę ze wszystkich słów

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

  transformedWords = words.map((word) => {
    let parts;

    if (words.length === 1) {
      if (word.length < 4) {
        maxLength = Math.max(maxLength, word.length);
        wordCount += 1; // Tu jest OK, dodajemy 1 linijkę
        return word;
      } else {
        parts = splitIntoThree(word);
      }
    } else {
      if (word.length < 4) {
        maxLength = Math.max(maxLength, word.length);
        wordCount += 1; // Tu jest OK, dodajemy 1 linijkę
        return word;
      } else {
        parts = splitIntoTwo(word);
      }
    }

    // Szukamy najdłuższego fragmentu dla obliczeń szerokości
    parts.forEach((part) => {
      maxLength = Math.max(maxLength, part.length);
    });

    // POPRAWKA: Dodajemy ilość nowych linijek do ogólnej sumy!
    wordCount += parts.length;

    return parts.join('\n');
  });

  return [transformedWords.join('\n'), maxLength, wordCount];
}
