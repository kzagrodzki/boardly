import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { db, storage } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

import UploadBox from '../components/createPost/uploadBox';
import StyledInput from '../components/createPost/styledInput';
import LimitWarning from '../components/createPost/limitWarning';
import AuthModal from '../components/AuthModal';

import { useAuth } from '../context/AuthContext';

function CreatePostPage() {
  const { currentUser, loading } = useAuth();
  const navigate = useNavigate();

  const tagColor = [
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#B8B8B8',
  ];
  const [availableColors, setAvailableColors] = useState(tagColor);

  const [title, setTitle] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [titleError, setTitleError] = useState(false);
  const [maxTitleUsed, setMaxTitleUsed] = useState(false);
  const [titleRequiredError, setTitleRequiredError] = useState(false);

  const [tagsError, setTagsError] = useState(false);
  const [maxTagsUsed, setMaxTagsUsed] = useState(false);
  const [maxTagLenUsed, setMaxTagLenUsed] = useState(false);

  const [imageRequiredError, setImageRequiredError] = useState(false);

  useEffect(() => {
    const event = new CustomEvent('post-submitting-state', {
      detail: isSubmitting,
    });
    window.dispatchEvent(event);
  }, [isSubmitting]);

  useEffect(() => {
    const triggerSubmit = () => handleCreatePost();
    window.addEventListener('request-post-submit', triggerSubmit);
    return () =>
      window.removeEventListener('request-post-submit', triggerSubmit);
  });

  const handleCreatePost = async () => {
    if (!currentUser) return;

    // Walidacja tytułu
    if (!title.trim()) {
      setTitleRequiredError(true);
      setTimeout(() => setTitleRequiredError(false), 3000);
      return;
    }

    if (!selectedFile) {
      setImageRequiredError(true);
      setTimeout(() => setImageRequiredError(false), 3000);
      return;
    }

    setIsSubmitting(true);

    try {
      const fileRef = ref(storage, `posts/${Date.now()}_${selectedFile.name}`);
      await uploadBytes(fileRef, selectedFile);
      const imageUrl = await getDownloadURL(fileRef);

      const imageRatio = await new Promise((resolve) => {
        const img = new Image();
        img.src = URL.createObjectURL(selectedFile);
        img.onload = () => resolve(img.height / img.width);
      });

      const tagNames = tags.map((tag) => tag.name);
      const titleWords = title.toLowerCase().split(/\s+/);
      const tagWords = tagNames.map((tag) => tag.toLowerCase());
      const searchKeywordsArray = [...titleWords, ...tagWords];

      const docRef = await addDoc(collection(db, 'posts'), {
        title: title,
        tags: tagNames,
        imageUrl: imageUrl,
        imageRatio: imageRatio,
        createdAt: serverTimestamp(),
        searchKeywords: searchKeywordsArray,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorPhoto: currentUser.photoURL || '',
      });

      navigate(`/post/${docRef.id}`);
    } catch (error) {
      // console.error('Error creating post: ', error);
      setIsSubmitting(false);
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = tagInput.trim();
      if (!value) return;

      if (availableColors.length === 0) {
        setTagsError(true);
        setMaxTagsUsed(true);
        setTimeout(() => setTagsError(false), 500);
        return;
      }

      setTags([...tags, { name: value, color: availableColors[0] }]);
      setAvailableColors(availableColors.slice(1));
      setTagInput('');
    }
  };

  if (loading) return null;

  if (!currentUser) {
    return (
      <main className="flex h-[calc(100vh-80px)] w-full items-center justify-center font-Outfit">
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <h1 className="text-3xl font-bold lg:text-4xl">Oops!</h1>
          <p className="text-xl font-medium text-gray-500">
            You must be logged in to create a post.
          </p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="mt-2 rounded-full bg-[#620a85] px-8 py-3 font-bold text-white transition-all hover:bg-[#50086c] active:scale-95"
          >
            Get Started
          </button>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </main>
    );
  }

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

          <LimitWarning isVisible={imageRequiredError}>
            Please upload an image to continue.
          </LimitWarning>

          {selectedFile && !imageRequiredError && (
            <span className="mt-1 font-Outfit text-sm text-gray-500">
              Click on the image to remove it.
            </span>
          )}
        </div>

        <div className="mt-4 flex w-[90vw] max-w-[450px] flex-col md:mt-0 md:max-w-none lg:h-[585px] lg:w-[450px] lg:max-w-[35vw]">
          <div className="contents md:flex md:flex-row md:justify-center md:gap-x-4 lg:contents">
            <div className="flex flex-col">
              <StyledInput
                type="text"
                placeholder="Title"
                autoComplete="off"
                value={title}
                hasError={titleError || titleRequiredError}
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

              <LimitWarning isVisible={maxTitleUsed || titleRequiredError}>
                {maxTitleUsed
                  ? 'Maximum number of characters (15) reached.'
                  : 'Title is required.'}
              </LimitWarning>
            </div>

            <div className="flex flex-col">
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

          <div className="mt-4 flex flex-wrap justify-center gap-1 lg:justify-start lg:gap-3">
            {tags.map((tag, index) => (
              <Tag
                key={index}
                tagName={tag.name}
                color={tag.color}
                i={index}
                onRemove={(i) => {
                  const removed = tags[i];
                  setTags(tags.filter((_, idx) => idx !== i));
                  setAvailableColors([...availableColors, removed.color]);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="hidden hover:bg-[#50086c] disabled:opacity-50 lg:absolute lg:bottom-4 lg:right-4 lg:block lg:rounded-[10px] lg:bg-[#620a85] lg:px-5 lg:py-[10px] lg:font-Outfit lg:text-[20px] lg:font-bold lg:text-white"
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
      <img src="/icons/removeTag.svg" className="w-6 md:w-8" alt="remove" />
    </span>
  );
}

export default CreatePostPage;
