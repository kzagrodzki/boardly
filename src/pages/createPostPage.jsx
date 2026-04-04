import { useState } from 'react';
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

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ZMIANA: Inicjujemy nawigację
  const navigate = useNavigate();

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

      const value = e.target.value.trim();
      if (!value) return;

      if (availableColors.length === 0) {
        setTagsError(true);
        setMaxTagsUsed(true);
        setTimeout(() => setTagsError(false), 500);
        return;
      }

      setMaxTagsUsed(false);

      const randomIndex = Math.floor(Math.random() * availableColors.length);
      const color = availableColors[randomIndex];

      const newAvailable = availableColors.filter((_, i) => i !== randomIndex);
      setAvailableColors(newAvailable);

      setTags([...tags, { name: value, color }]);

      e.target.value = '';
    }
  };

  return (
    <main className="relative flex w-full flex-col items-center md:h-[calc(100vh-80px)] md:pt-[10vh] lg:h-[calc(100vh-80px)]">
      <div className="flex flex-col items-center pt-6 md:gap-4 md:pt-0 lg:flex-row lg:items-start lg:justify-center lg:gap-10">
        <UploadBox
          title={title.toUpperCase()}
          onImageSelect={setSelectedFile}
        />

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
                hasError={tagsError}
                onKeyDown={handleAddTag}
              />

              <LimitWarning isVisible={maxTagsUsed}>
                Maximum number of tags (6) reached.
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
        onClick={handleCreatePost}
        disabled={isSubmitting}
        className="mt-6 w-fit self-center rounded-[10px] bg-[#620a85] px-5 py-[10px] font-Outfit text-[20px] font-bold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50 md:absolute md:bottom-0 md:right-4 md:block lg:bottom-4"
      >
        {isSubmitting ? 'Uploading...' : 'Create Post'}
      </button>
    </main>
  );
}

function Tag({ tagName, color, onRemove, i }) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="flex items-center gap-3 rounded-[10px] px-4 py-2 font-Outfit text-[18px] font-bold text-white hover:opacity-70 md:text-[26px]"
    >
      {tagName}
      <img
        src="/icons/removeTag.svg"
        className="w-6 cursor-pointer md:w-8"
        onClick={() => onRemove(i)}
      />
    </span>
  );
}

export default CreatePostPage;
