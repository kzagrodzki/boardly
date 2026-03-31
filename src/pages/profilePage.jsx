import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from '../components/postCard';
import useDeviceType from '../components/deviceType';

import Cropper from 'react-easy-crop';

import { db, storage } from '../firebase';
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  doc,
  setDoc,
  getDoc,
  writeBatch,
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';

import { useAuth } from '../context/AuthContext';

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
        file.name = 'cropped_avatar.jpeg';
        resolve({ file, url: URL.createObjectURL(file) });
      } else {
        reject(new Error('Canvas is empty'));
      }
    }, 'image/jpeg');
  });
}

function ProfilePage() {
  const [items, setItems] = useState([]);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { currentUser } = useAuth();
  const navigate = useNavigate();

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
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);

  // --- NOWY STAN DO KOPIOWANIA LINKU ---
  const [isCopied, setIsCopied] = useState(false);

  const deviceType = useDeviceType();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      setNewUsername(currentUser.displayName || '');
      fetchUserDataAndPosts(currentUser.uid);
    } else {
      setIsLoading(false);
    }
  }, [currentUser]);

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
      );
      const postsSnap = await getDocs(qPosts);

      const postsData = postsSnap.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          image: data.imageUrl,
          tags: data.tags,
        };
      });

      setItems(postsData);
    } catch (error) {
      console.error('Błąd przy pobieraniu danych: ', error);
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
      console.error('Błąd podczas pobierania listy użytkowników:', error);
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

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleCropApply = async () => {
    try {
      const croppedImage = await getCroppedImg(imageToCrop, croppedAreaPixels);

      setSelectedFile(croppedImage.file);
      setPreviewUrl(croppedImage.url);

      setIsCropModalOpen(false);
      setImageToCrop(null);
    } catch (e) {
      console.error('Błąd podczas kadrowania zdjęcia:', e);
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
            console.log('Stare zdjęcie nie istnieje lub błąd usuwania:', error);
          }
        }

        const fileRef = ref(
          storage,
          `avatars/${currentUser.uid}_${Date.now()}`,
        );
        await uploadBytes(fileRef, selectedFile);
        updatedPhotoURL = await getDownloadURL(fileRef);
      }

      // 3. Aktualizacja na koncie Auth
      await updateProfile(currentUser, {
        displayName: finalUsername,
        photoURL: updatedPhotoURL,
      });

      // --- 4. BATCH WRITES (Hurtowa aktualizacja bazy NoSQL) ---
      const batch = writeBatch(db);

      // Dodajemy do batcha aktualizację głównego dokumentu usera
      const userDocRef = doc(db, 'users', currentUser.uid);
      batch.set(
        userDocRef,
        {
          username: finalUsername,
          photoURL: updatedPhotoURL || '',
        },
        { merge: true },
      );

      // Szukamy wszystkich postów tego autora
      const postsRef = collection(db, 'posts');
      const qPosts = query(postsRef, where('authorId', '==', currentUser.uid));
      const postsSnapshot = await getDocs(qPosts);

      // Dla każdego znalezionego posta dodajemy operację update do batcha
      postsSnapshot.forEach((postDoc) => {
        batch.update(postDoc.ref, {
          authorName: finalUsername, // Aktualizujemy nazwę w starych postach!
          authorPhoto: updatedPhotoURL || '', // Aktualizujemy zdjęcie w starych postach!
        });
      });

      // Wykonujemy wszystkie zaplanowane operacje naraz!
      await batch.commit();
      // ---------------------------------------------------------

      window.location.reload();
    } catch (error) {
      console.error('Błąd podczas aktualizacji profilu:', error);
      setError('An error occurred while saving.');
      setIsSaving(false);
    }
  };
  // --- NOWA FUNKCJA DO UDOSTĘPNIANIA ---
  const handleShareProfile = () => {
    // Generujemy link do publicznego profilu (zamiast /profile, dajemy /user/Nick)
    const publicProfileUrl = `${window.location.origin}/user/${currentUser.displayName}`;
    navigator.clipboard.writeText(publicProfileUrl);
    setIsCopied(true);

    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const columnsData = useMemo(() => {
    const numColumns = deviceType === 'mobile' ? 2 : 3;
    const cols = Array.from({ length: numColumns }, () => []);

    items.forEach((item, i) => {
      cols[i % numColumns].push(item);
    });

    return cols;
  }, [deviceType, items]);

  if (isLoading) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold">
        Loading...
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
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black bg-opacity-80 p-4 backdrop-blur-sm">
          <div className="relative flex w-full max-w-[500px] flex-col overflow-hidden rounded-[32px] bg-white shadow-2xl">
            <div className="p-6 pb-4 text-center">
              <h2 className="font-Outfit text-2xl font-bold text-gray-800">
                Crop your picture
              </h2>
              <p className="text-sm text-gray-500">
                Pinch or scroll to zoom, drag to move
              </p>
            </div>

            <div className="relative h-[50vh] w-full touch-none overscroll-none bg-white">
              <Cropper
                image={imageToCrop}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="flex flex-col gap-4 p-6">
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mx-auto w-full max-w-[300px] border-none bg-transparent accent-[#620a85] outline-none [-webkit-tap-highlight-color:transparent] focus:outline-none focus:ring-0"
              />

              <div className="flex justify-between gap-4 pt-2">
                <button
                  onClick={() => {
                    setIsCropModalOpen(false);
                    setImageToCrop(null);
                  }}
                  className="flex-1 rounded-full bg-gray-200 px-4 py-3 font-bold text-gray-800 transition-colors hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCropApply}
                  className="flex-1 rounded-full bg-[#620a85] px-4 py-3 font-bold text-white transition-colors hover:bg-[#50086c]"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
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
          {isEditing ? (
            <div className="flex flex-col items-center gap-1">
              <input
                type="text"
                value={newUsername}
                onChange={(e) => {
                  setNewUsername(e.target.value);
                  setError('');
                }}
                placeholder="Username"
                className="rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-2 text-center text-3xl font-bold outline-none transition-colors focus:border-[#620a85] lg:text-4xl"
              />
              {error && (
                <span className="text-sm font-semibold text-red-500">
                  {error}
                </span>
              )}
            </div>
          ) : (
            <h1 className="text-4xl font-bold text-gray-900 lg:text-5xl">
              {currentUser.displayName || 'user'}
            </h1>
          )}

          <div className="mt-4 flex flex-row items-center gap-x-4 text-lg font-medium text-gray-800">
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
            <button
              onClick={handleShareProfile}
              title="Copy public profile link"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f1f1] transition-colors hover:bg-[#e2e2e2]"
            >
              {isCopied ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="h-6 w-6 text-green-600"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="h-6 w-6 text-gray-800"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
              )}
            </button>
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
                className="h-12 rounded-full bg-gray-300 px-6 font-bold text-gray-800 transition-colors hover:bg-gray-400"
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
              className="h-12 rounded-full bg-[#e0e0e0] px-8 font-bold text-black transition-colors hover:bg-[#d1d1d1]"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Wyświetlanie postów */}
      <div className="flex w-full justify-center gap-x-3 px-3 lg:gap-x-8 lg:px-8">
        {items.length === 0 ? (
          <div className="mt-10 text-xl font-medium text-gray-500">
            You haven't created any posts yet.
          </div>
        ) : (
          columnsData.map((columnItems, colIndex) => (
            <div
              key={colIndex}
              className="flex w-0 flex-1 flex-col gap-y-3 lg:max-w-[340px] lg:gap-y-8"
            >
              {columnItems.map((item, i) => (
                <PostCard key={item.id} {...item} deviceType={deviceType} />
              ))}
            </div>
          ))
        )}
      </div>

      {/* MODAL WYŚWIETLAJĄCY UŻYTKOWNIKÓW */}
      {modalType && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm"
          onClick={() => setModalType(null)}
        >
          <div
            className="relative flex w-full max-w-[400px] flex-col rounded-[32px] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setModalType(null)}
              className="absolute right-5 top-4 text-3xl font-bold leading-none text-gray-400 hover:text-gray-800"
            >
              &times;
            </button>

            <h2 className="mb-6 mt-2 text-center font-Outfit text-2xl font-bold text-gray-800">
              {modalType === 'followers' ? 'Followers' : 'Following'}
            </h2>

            <div className="flex max-h-[400px] flex-col gap-4 overflow-y-auto pr-2">
              {isModalLoading ? (
                <p className="text-center font-Outfit font-medium text-gray-500">
                  Loading...
                </p>
              ) : modalUsers.length === 0 ? (
                <p className="text-center font-Outfit font-medium text-gray-500">
                  {modalType === 'followers'
                    ? 'No followers yet.'
                    : "You aren't following anyone."}
                </p>
              ) : (
                modalUsers.map((user, idx) => (
                  <div
                    key={idx}
                    className="flex cursor-pointer items-center gap-4 rounded-xl p-2 transition-colors hover:bg-gray-100"
                    onClick={() => {
                      setModalType(null);
                      navigate(`/user/${user.username}`);
                    }}
                  >
                    <img
                      src={user.photoURL || '/icons/defaultProfilePic.svg'}
                      alt={user.username}
                      className="h-12 w-12 rounded-full object-cover shadow-sm"
                    />
                    <span className="font-Outfit text-lg font-semibold text-gray-800">
                      @{user.username}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ProfilePage;
