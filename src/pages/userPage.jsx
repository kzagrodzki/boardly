import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PostCard from '../components/postCard';
import useDeviceType from '../components/deviceType';

import { db } from '../firebase';
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  limit,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
} from 'firebase/firestore';

import { useAuth } from '../context/AuthContext';

function UserPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [userData, setUserData] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  const [isCopied, setIsCopied] = useState(false);

  // FUNKCJA KOPIUJĄCA LINK

  const deviceType = useDeviceType();

  const handleShareProfile = () => {
    // Kopiuje obecny adres URL z przeglądarki do schowka
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);

    // Po 2 sekundach wracamy do oryginalnej ikonki
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  useEffect(() => {
    if (currentUser && currentUser.displayName === id) {
      navigate('/profile');
    }
  }, [currentUser, id, navigate]);

  useEffect(() => {
    const fetchUserAndPosts = async () => {
      if (currentUser && currentUser.displayName === id) return;

      setIsLoading(true);
      try {
        const usersRef = collection(db, 'users');
        const qUser = query(usersRef, where('username', '==', id), limit(1));
        const userSnap = await getDocs(qUser);

        if (userSnap.empty) {
          console.error('Nie znaleziono takiego użytkownika!');
          setUserData(null);
          setIsLoading(false);
          return;
        }

        const userDoc = userSnap.docs[0];
        const foundUserData = userDoc.data();
        const userUid = userDoc.id;

        setUserData(foundUserData);

        if (currentUser) {
          const myDocRef = doc(db, 'users', currentUser.uid);
          const myDocSnap = await getDoc(myDocRef);
          if (myDocSnap.exists()) {
            const myData = myDocSnap.data();
            const myFollowingList = myData.following || [];
            setIsFollowing(myFollowingList.includes(userUid));
          }
        }

        const qPosts = query(
          collection(db, 'posts'),
          where('authorId', '==', userUid),
          orderBy('createdAt', 'desc'),
        );

        const querySnapshot = await getDocs(qPosts);

        const postsData = querySnapshot.docs.map((doc) => {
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

    if (id) {
      fetchUserAndPosts();
    }
  }, [id, currentUser]);

  const handleFollowToggle = async () => {
    if (!currentUser || !userData) return;

    setIsFollowLoading(true);

    try {
      const myDocRef = doc(db, 'users', currentUser.uid);
      const viewedUserRef = doc(db, 'users', userData.uid);

      if (isFollowing) {
        await updateDoc(myDocRef, {
          following: arrayRemove(userData.uid),
        });
        await updateDoc(viewedUserRef, {
          followersCount: increment(-1),
        });

        setIsFollowing(false);
        setUserData((prev) => ({
          ...prev,
          followersCount: Math.max(0, prev.followersCount - 1),
        }));
      } else {
        await updateDoc(myDocRef, {
          following: arrayUnion(userData.uid),
        });
        await updateDoc(viewedUserRef, {
          followersCount: increment(1),
        });

        setIsFollowing(true);
        setUserData((prev) => ({
          ...prev,
          followersCount: prev.followersCount + 1,
        }));
      }
    } catch (error) {
      console.error('Błąd podczas zmiany statusu obserwacji:', error);
    } finally {
      setIsFollowLoading(false);
    }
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
        Loading user...
      </main>
    );
  }

  if (!userData) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold text-red-500">
        User not found.
      </main>
    );
  }

  return (
    <main className="mb-8 flex h-full w-full flex-col items-center pt-8 font-Outfit lg:pt-16">
      {/* NOWA, CZYSTA SEKCJA PROFILU */}
      <div className="mb-12 flex w-full max-w-[600px] flex-col items-center px-4 text-center">
        {/* Awatar */}
        <img
          src={userData.photoURL || '/icons/defaultProfilePic.svg'}
          alt="Profile"
          className="aspect-square h-[120px] w-[120px] rounded-full object-cover shadow-sm lg:h-[150px] lg:w-[150px]"
        />

        {/* Nazwa i statystyki */}
        <div className="mt-4 flex flex-col items-center">
          <h1 className="text-4xl font-bold text-gray-900 lg:text-5xl">
            {userData.username || 'user'}
          </h1>

          <div className="mt-4 flex flex-row items-center gap-x-4 text-lg font-medium text-gray-800">
            <span className="cursor-pointer transition-colors hover:text-black hover:underline">
              <strong>{userData.followersCount || 0}</strong> followers
            </span>
            <span className="text-gray-300">•</span>
            <span className="cursor-pointer transition-colors hover:text-black hover:underline">
              <strong>{userData.following?.length || 0}</strong> following
            </span>
          </div>
        </div>

        {/* Przyciski Akcji */}
        {/* Przyciski Akcji */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {/* AKTYWNY Przycisk Udostępniania */}
          <button
            onClick={handleShareProfile}
            title="Copy profile link"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f1f1] transition-colors hover:bg-[#e2e2e2]"
          >
            {isCopied ? (
              // Ikona sukcesu (Zielony ptaszek)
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
              // Oryginalna ikona udostępniania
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

          {/* Główny przycisk Follow */}
          {/* ... tutaj reszta Twojego kodu ... */}

          {/* Główny przycisk Follow */}
          {currentUser && (
            <button
              onClick={handleFollowToggle}
              disabled={isFollowLoading}
              className={`h-12 rounded-full px-8 font-bold transition-colors disabled:opacity-50 ${
                isFollowing
                  ? 'bg-[#f1f1f1] text-gray-800 hover:bg-[#e2e2e2]'
                  : 'bg-[#620a85] text-white hover:bg-[#50086c]'
              }`}
            >
              {isFollowLoading
                ? 'Wait...'
                : isFollowing
                  ? 'Unfollow'
                  : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* SEKCJA POSTÓW */}
      <div className="flex w-full justify-center gap-x-3 px-3 lg:gap-x-8 lg:px-8">
        {items.length === 0 ? (
          <div className="mt-10 text-xl font-medium text-gray-500">
            This user hasn't posted anything yet.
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
    </main>
  );
}

export default UserPage;
