import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { db, storage, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import UploadBox from '../components/createPost/uploadBox';
import StyledInput from '../components/createPost/styledInput';
import LimitWarning from '../components/createPost/limitWarning';

function CreatePostPage() {
  const tagColor = [
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#B8B8B8',
  ];
  const [availableColors, setAvailableColors] = useState(tagColor);
  const [tagsError, setTagsError] = useState(false);
  const [maxTagsUsed, setMaxTagsUsed] = useState(false);

  const [titleError, setTitleError] = useState(false);
  const [maxTitleUsed, setMaxTitleUsed] = useState(false);

  const [title, setTitle] = useState('');
  const [tags, setTags] = useState([]);

  const [tagInput, setTagInput] = useState('');
  const [maxTagLenUsed, setMaxTagLenUsed] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const event = new CustomEvent('post-submitting-state', {
      detail: isSubmitting,
    });
    window.dispatchEvent(event);
  }, [isSubmitting]);

  useEffect(() => {
    const triggerSubmit = () => {
      // Gdy usłyszymy sygnał z Navbara, odpalamy naszą funkcję wysyłania!
      handleCreatePost();
    };

    window.addEventListener('request-post-submit', triggerSubmit);

    return () =>
      window.removeEventListener('request-post-submit', triggerSubmit);
  });

  // ZAKTUALIZOWANA FUNKCJA WYSYŁAJĄCA
  const handleCreatePost = async () => {
    // 1. Pobieramy aktualnie zalogowanego użytkownika
    const user = auth.currentUser;

    // Zabezpieczenie: Jeśli nikt nie jest zalogowany, przerywamy
    if (!user) {
      alert('You must be logged in to create a post!');
      return;
    }

    if (!title.trim()) {
      alert('Please add a title!');
      return;
    }
    if (!selectedFile) {
      alert('Please upload an image!');
      return;
    }

    setIsSubmitting(true);

    try {
      // Wysyłamy zdjęcie do Storage
      const fileRef = ref(storage, `posts/${Date.now()}_${selectedFile.name}`);
      await uploadBytes(fileRef, selectedFile);

      // Pobieramy publiczny link do wrzuconego zdjęcia
      const imageUrl = await getDownloadURL(fileRef);

      const imageRatio = await new Promise((resolve) => {
        const img = new Image();
        img.src = URL.createObjectURL(selectedFile);
        img.onload = () => {
          resolve(img.height / img.width);
        };
      });

      const tagNames = tags.map((tag) => tag.name);

      // --- TWORZENIE TABLICY SŁÓW KLUCZOWYCH (DO WYSZUKIWARKI) ---
      // 1. Rozbijamy tytuł na pojedyncze słowa, zamieniając na małe litery
      const titleWords = title.toLowerCase().split(/\s+/);

      // 2. Tagi też zamieniamy na małe litery
      const tagWords = tagNames.map((tag) => tag.toLowerCase());

      // 3. Łączymy obie tablice w jedną wspólną
      const searchKeywordsArray = [...titleWords, ...tagWords];
      // -------------------------------------------------------------------

      // ZMIANA: Zapisujemy wynik addDoc do zmiennej docRef
      const docRef = await addDoc(collection(db, 'posts'), {
        title: title,
        tags: tagNames,
        imageUrl: imageUrl,
        imageRatio: imageRatio,
        createdAt: serverTimestamp(),

        // POLE DLA WYSZUKIWARKI
        searchKeywords: searchKeywordsArray,

        // DANE AUTORA
        authorId: user.uid,
        authorName: user.displayName,
        authorPhoto: user.photoURL || '',
      });

      // ZMIANA: Zamiast alert() i reload(), używamy ID z docRef, aby wejść na stronę nowego posta
      navigate(`/post/${docRef.id}`);
    } catch (error) {
      console.error('Error creating post: ', error);
      alert('Something went wrong!');
      setIsSubmitting(false); // Pozwalamy na ponowną próbę w razie błędu
    }
    // ZMIANA: Usunąłem "finally { setIsSubmitting(false); }", ponieważ jeśli nawigujemy
    // do nowej strony, nie musimy odblokowywać przycisku (komponent i tak zniknie z ekranu).
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      // ZMIANA: pobieramy wartość z naszego nowego stanu
      const value = tagInput.trim();
      if (!value) return;

      if (availableColors.length === 0) {
        setTagsError(true);
        setMaxTagsUsed(true);
        setTimeout(() => setTagsError(false), 500);
        return;
      }

      setMaxTagsUsed(false);
      setMaxTagLenUsed(false); // Resetujemy błąd limitu znaków po dodaniu tagu

      const randomIndex = Math.floor(Math.random() * availableColors.length);
      const color = availableColors[randomIndex];

      const newAvailable = availableColors.filter((_, i) => i !== randomIndex);
      setAvailableColors(newAvailable);

      setTags([...tags, { name: value, color }]);

      // ZMIANA: czyścimy stan inputa zamiast modyfikować e.target.value
      setTagInput('');
    }
  };

  return (
    <form
      id="create-post-page"
      onSubmit={(e) => {
        e.preventDefault();
        handleCreatePost();
      }}
      className="relative flex w-full flex-col items-center md:pt-[5vh] lg:h-[calc(100vh-80px)] lg:justify-center lg:pb-0 lg:pt-0"
    >
      <div className="flex flex-col items-center pt-6 md:gap-4 md:pt-0 lg:flex-row lg:gap-10">
        <div className="flex w-full flex-col items-center justify-center">
          <UploadBox
            title={title.toUpperCase()}
            onImageSelect={setSelectedFile}
          />

          {/* Informacja pod boksem, widoczna tylko gdy wybrano plik */}
          {selectedFile && (
            <span className="mt-1 font-Outfit text-sm text-gray-500">
              Click on the image to remove it.
            </span>
          )}
        </div>

        <div className="mt-4 flex w-[90vw] max-w-[450px] flex-col md:mt-0 md:max-w-none lg:h-[585px] lg:w-[450px] lg:max-w-[35vw] lg:flex-col">
          <div className="contents md:flex md:flex-row md:justify-center md:gap-x-4 lg:contents">
            <div className="contents md:flex md:w-[calc(50%-8px)] md:flex-col lg:contents">
              <StyledInput
                type="text"
                placeholder="Title"
                autoComplete="off"
                value={title}
                hasError={titleError}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.length > 15) {
                    setTitleError(true);
                    setMaxTitleUsed(true);
                    setTimeout(() => setTitleError(false), 500);
                  } else {
                    setMaxTitleUsed(false);
                    setTitle(val);
                  }
                }}
              />

              <LimitWarning isVisible={maxTitleUsed}>
                Maximum number of characters (15) reached.
              </LimitWarning>
            </div>
            <div className="contents md:flex md:w-[calc(50%-8px)] md:flex-col lg:contents">
              <StyledInput
                type="text"
                placeholder="Tags"
                autoComplete="off"
                value={tagInput}
                hasError={tagsError}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.length > 10) {
                    setTagsError(true);
                    setMaxTagLenUsed(true);
                    setMaxTagsUsed(false); // Ukrywamy stary błąd, by pokazać ten o znakach
                    setTimeout(() => setTagsError(false), 500);
                  } else {
                    setMaxTagLenUsed(false);
                    setTagInput(val);
                  }
                }}
                onKeyDown={handleAddTag}
              />

              <LimitWarning isVisible={maxTagsUsed || maxTagLenUsed}>
                {maxTagsUsed
                  ? 'Maximum number of tags (6) reached.'
                  : 'Maximum 10 characters per tag.'}
              </LimitWarning>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-1 md:w-4/5 md:gap-2 md:self-center lg:justify-start lg:gap-3 lg:self-start">
            {tags.map((tag, index) => (
              <Tag
                key={index}
                tagName={tag.name}
                color={tag.color}
                i={index}
                onRemove={(index) => {
                  const removedTag = tags[index];
                  setTags(tags.filter((_, idx) => idx !== index));
                  setAvailableColors([...availableColors, removedTag.color]);
                  setMaxTagsUsed(false);
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="hidden disabled:cursor-not-allowed disabled:opacity-50 lg:absolute lg:bottom-4 lg:right-4 lg:block lg:w-fit lg:rounded-[10px] lg:bg-[#620a85] lg:px-5 lg:py-[10px] lg:font-Outfit lg:text-[20px] lg:font-bold lg:text-white lg:hover:bg-[#50086c]"
      >
        {isSubmitting ? 'Uploading...' : 'Create Post'}
      </button>
    </form>
  );
}

function Tag({ tagName, color, onRemove, i }) {
  return (
    <span
      style={{ backgroundColor: color }}
      onClick={() => onRemove(i)}
      className="flex cursor-pointer items-center gap-3 rounded-[10px] px-4 py-2 font-Outfit text-[18px] font-bold text-white shadow-sm hover:opacity-70 md:text-[26px]"
    >
      {tagName}
      <img src="/icons/removeTag.svg" className="w-6 md:w-8" />
    </span>
  );
}

export default CreatePostPage;
