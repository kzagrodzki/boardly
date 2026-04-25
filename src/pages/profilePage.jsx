import React, { useState, useEffect, useRef } from 'react';

import { db, storage } from '../firebase';
import { updateProfile } from 'firebase/auth';
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  doc,
  getDoc,
  limit,
  startAfter,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';

import PostGrid from '../components/postGrid';
import useDeviceType from '../components/deviceType';
import { useAuth } from '../context/AuthContext';

import ShareButton from '../components/profilePage/shareButton';
import UserListModal from '../components/profilePage/userListModal';
import ImageCropModal from '../components/profilePage/imageCropModal';
import InfiniteScrollTrigger from '../components/infiniteScrollTrigger';

import { updateUserProfileInDB } from '../services/userUtils';

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

async function getCroppedImg(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((file) => {
      if (file) {
        file.name = 'cropped_avatar.webp';
        resolve({ file, url: URL.createObjectURL(file) });
      } else {
        reject(new Error('Canvas is empty'));
      }
    }, 'image/webp');
  });
}

function ProfilePage() {
  const [items, setItems] = useState([]);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { currentUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const [modalType, setModalType] = useState(null);
  const [modalUsers, setModalUsers] = useState([]);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const [imageToCrop, setImageToCrop] = useState(null);

  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  const deviceType = useDeviceType();
  const fileInputRef = useRef(null);

  const POSTS_LIMIT = deviceType === 'tablet' ? 10 : 8;

  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setNewUsername(currentUser.displayName || '');
      fetchUserDataAndPosts(currentUser.uid);
    } else {
      setIsLoading(false);
    }
  }, [currentUser]);

  const loadMorePosts = async () => {
    if (isFetchingMore || !hasMore || !lastDoc || !currentUser) return;
    setIsFetchingMore(true);

    try {
      const qPosts = query(
        collection(db, 'posts'),
        where('authorId', '==', currentUser.uid),
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(POSTS_LIMIT),
      );

      const postsSnap = await getDocs(qPosts);
      const newPosts = postsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setLastDoc(postsSnap.docs[postsSnap.docs.length - 1] || null);
      setHasMore(postsSnap.docs.length === POSTS_LIMIT);
      setItems((prev) => [...prev, ...newPosts]);
    } catch (error) {
      // console.error('Błąd przy doładowywaniu:', error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  const fetchUserDataAndPosts = async (uid) => {
    setIsLoading(true);
    try {
      const userDocRef = doc(db, 'users', uid);
      const userDocSnap = await getDoc(userDocRef);
      if (userDocSnap.exists()) {
        setUserData(userDocSnap.data());
      }

      const qPosts = query(
        collection(db, 'posts'),
        where('authorId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(POSTS_LIMIT),
      );
      const postsSnap = await getDocs(qPosts);

      const postsData = postsSnap.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          image: data.imageUrl,
          tags: data.tags,
          imageRatio: data.imageRatio,
        };
      });

      setLastDoc(postsSnap.docs[postsSnap.docs.length - 1] || null);
      setHasMore(postsSnap.docs.length === POSTS_LIMIT);

      setItems(postsData);
    } catch (error) {
      // console.error('Błąd przy pobieraniu danych: ', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = async (type) => {
    if (!userData) return;
    setModalType(type);
    setIsModalLoading(true);
    setModalUsers([]);

    try {
      const usersRef = collection(db, 'users');
      let q;

      if (type === 'followers') {
        q = query(
          usersRef,
          where('following', 'array-contains', currentUser.uid),
        );
      } else if (type === 'following') {
        const followingList = userData.following || [];
        if (followingList.length > 0) {
          const safeList = followingList.slice(0, 30);
          q = query(usersRef, where('uid', 'in', safeList));
        } else {
          setIsModalLoading(false);
          return;
        }
      }

      const snap = await getDocs(q);
      const fetchedUsers = snap.docs.map((doc) => doc.data());
      setModalUsers(fetchedUsers);
    } catch (error) {
      // console.error('Błąd podczas pobierania listy użytkowników:', error);
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);

      setImageToCrop(imageUrl);
      setIsCropModalOpen(true);

      e.target.value = null;
    }
  };

  const handleCropApply = async (imageSrc, areaPixels) => {
    try {
      // getCroppedImg używa teraz danych podanych w nawiasach przez modal
      const croppedImage = await getCroppedImg(imageSrc, areaPixels);

      setSelectedFile(croppedImage.file);
      setPreviewUrl(croppedImage.url);

      setIsCropModalOpen(false);
      setImageToCrop(null);
    } catch (e) {
      // console.error('Błąd podczas kadrowania zdjęcia:', e);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    const finalUsername = newUsername.trim();

    if (!finalUsername) {
      setError('Username cannot be empty.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      // 1. Sprawdzanie unikalności nazwy
      if (finalUsername !== currentUser.displayName) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username', '==', finalUsername));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          setError('This username is already taken.');
          setIsSaving(false);
          return;
        }
      }

      let updatedPhotoURL = currentUser.photoURL;

      // 2. Obsługa zdjęcia: usunięcie starego i wgranie nowego
      if (selectedFile) {
        if (currentUser.photoURL && currentUser.photoURL.includes('firebase')) {
          try {
            const oldPhotoRef = ref(storage, currentUser.photoURL);
            await deleteObject(oldPhotoRef);
          } catch (error) {
            // console.log('Stare zdjęcie nie istnieje lub błąd usuwania:', error);
          }
        }

        const fileRef = ref(
          storage,
          `avatars/${currentUser.uid}_${Date.now()}`,
        );
        await uploadBytes(fileRef, selectedFile);
        const uploadedOriginalUrl = await getDownloadURL(fileRef);
        updatedPhotoURL = uploadedOriginalUrl.replace(
          /(\.[a-zA-Z0-9]+)?(\?.*)$/,
          (match, ext, query) => {
            return '_150x150' + (query || '');
          },
        );
      }

      await updateProfile(currentUser, {
        displayName: finalUsername,
        photoURL: updatedPhotoURL,
      });

      await updateUserProfileInDB(
        currentUser.uid,
        finalUsername,
        updatedPhotoURL,
      );
      // ---------------------------------------------------------

      window.location.reload();
    } catch (error) {
      // console.error('Błąd podczas aktualizacji profilu:', error);
      setError('An error occurred while saving.');
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold">
        {/* Loading... */}
      </main>
    );
  }

  if (!currentUser) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold">
        Please log in to view your profile.
      </main>
    );
  }

  const displayImage =
    previewUrl || currentUser?.photoURL || '/icons/defaultProfilePic.svg';

  return (
    <main className="mb-8 flex h-full w-full flex-col items-center pt-8 font-Outfit lg:pt-16">
      {/* MODAL DO KADROWANIA ZDJĘCIA */}
      {isCropModalOpen && imageToCrop && (
        <ImageCropModal
          imageSrc={imageToCrop}
          onClose={() => {
            setIsCropModalOpen(false);
            setImageToCrop(null);
          }}
          onConfirm={handleCropApply}
          isProcessing={false} // Nie potrzebujemy tu paska ładowania
        />
      )}

      {/* --- NOWY CZYSTY NAGŁÓWEK PROFILU --- */}
      <div className="mb-12 flex w-full max-w-[600px] flex-col items-center px-4 text-center">
        {/* Awatar z opcją zmiany */}
        <div
          className="group relative flex aspect-square h-[120px] w-[120px] cursor-pointer items-center justify-center overflow-hidden rounded-full shadow-sm lg:h-[150px] lg:w-[150px]"
          onClick={() => isEditing && fileInputRef.current.click()}
        >
          <img
            src={displayImage}
            alt="Profile"
            className="h-full w-full object-cover"
          />

          {isEditing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-center font-bold text-white transition-opacity hover:bg-opacity-60">
              Change <br /> Picture
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>

        {/* Dane Użytkownika / Edycja */}
        <div className="mt-4 flex flex-col items-center">
          {/* 1. SAM INPUT LUB NAGŁÓWEK */}
          {isEditing ? (
            <input
              type="text"
              value={newUsername}
              onChange={(e) => {
                const val = e.target.value;
                if (val.length > 14) {
                  setError('Maximum 14 characters allowed.');
                } else {
                  setNewUsername(val);
                  setError('');
                }
              }}
              className="m-0 w-full border-none bg-transparent p-0 text-center text-4xl font-bold leading-tight text-gray-600 outline-none focus:ring-0 lg:text-5xl lg:leading-tight"
            />
          ) : (
            <h1 className="text-4xl font-bold leading-tight lg:text-5xl lg:leading-tight">
              {currentUser.displayName}
            </h1>
          )}

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isEditing && error
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <span className="block font-Outfit text-[13px] font-medium text-[#ff0000] md:text-base lg:text-base">
                {error}
              </span>
            </div>
          </div>

          <div className="mt-1 flex flex-row items-center gap-x-4 text-lg font-medium">
            <span
              className="cursor-pointer transition-colors hover:text-black hover:underline"
              onClick={() => handleOpenModal('followers')}
            >
              <strong>{userData?.followersCount || 0}</strong> followers
            </span>
            <span className="text-gray-300">•</span>
            <span
              className="cursor-pointer transition-colors hover:text-black hover:underline"
              onClick={() => handleOpenModal('following')}
            >
              <strong>{userData?.following?.length || 0}</strong> following
            </span>
          </div>
        </div>

        {/* Przyciski Akcji */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {/* Przycisk Udostępniania (Znika w trybie edycji) */}
          {!isEditing && (
            <ShareButton
              profileUrl={`${window.location.origin}/user/${currentUser.displayName}`}
            />
          )}

          {isEditing ? (
            <>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setSelectedFile(null);
                  setPreviewUrl(null);
                  setNewUsername(currentUser.displayName || '');
                  setError('');
                }}
                className="h-12 rounded-full bg-[#f1f1f1] px-6 font-bold transition-colors hover:bg-[#e2e2e2]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="h-12 rounded-full bg-[#620a85] px-8 font-bold text-white transition-colors hover:bg-[#50086c] disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="h-12 rounded-full bg-[#f1f1f1] px-8 font-bold transition-colors hover:bg-[#e2e2e2]"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <PostGrid
        items={items}
        deviceType={deviceType}
        emptyMessage="You haven't created any posts yet."
      />
      <InfiniteScrollTrigger
        hasMore={hasMore}
        isLoading={isLoading}
        isFetchingMore={isFetchingMore}
        onLoadMore={loadMorePosts}
      />
      <UserListModal
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        type={modalType}
        users={modalUsers}
        isLoading={isModalLoading}
      />
    </main>
  );
}

export default ProfilePage;
