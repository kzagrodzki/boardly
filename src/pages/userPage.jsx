import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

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
  startAfter,
} from 'firebase/firestore';

import PostGrid from '../components/postGrid';
import useDeviceType from '../components/deviceType';
import { useAuth } from '../context/AuthContext';
import InfiniteScrollTrigger from '../components/infiniteScrollTrigger';

import ShareButton from '../components/profilePage/shareButton';
import UserListModal from '../components/profilePage/userListModal';

function UserPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [userData, setUserData] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  const [modalType, setModalType] = useState(null);
  const [modalUsers, setModalUsers] = useState([]);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const deviceType = useDeviceType();

  const POSTS_LIMIT = deviceType === 'tablet' ? 10 : 8;

  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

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
          // console.error('Nie znaleziono takiego użytkownika!');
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
          limit(POSTS_LIMIT),
        );

        const querySnapshot = await getDocs(qPosts);

        const postsData = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.title,
            image: data.imageUrl,
            tags: data.tags,
            imageRatio: data.imageRatio,
          };
        });

        setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
        setHasMore(querySnapshot.docs.length === POSTS_LIMIT);

        setItems(postsData);
      } catch (error) {
        // console.error('Błąd przy pobieraniu danych: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchUserAndPosts();
    }
  }, [id, currentUser]);

  const loadMorePosts = async () => {
    if (isFetchingMore || !hasMore || !lastDoc || !userData) return;
    setIsFetchingMore(true);

    try {
      const qPosts = query(
        collection(db, 'posts'),
        where('authorId', '==', userData.uid), // <-- Tu używamy ID oglądanego usera
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(POSTS_LIMIT),
      );

      const querySnapshot = await getDocs(qPosts);
      const newPosts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
      setHasMore(querySnapshot.docs.length === POSTS_LIMIT);
      setItems((prev) => [...prev, ...newPosts]);
    } catch (error) {
      // console.error(error);
    } finally {
      setIsFetchingMore(false);
    }
  };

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
      // console.error('Błąd podczas zmiany statusu obserwacji:', error);
    } finally {
      setIsFollowLoading(false);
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
          where('following', 'array-contains', userData.uid), // Szukamy kogoś kto obserwuje TEGO użytkownika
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
          <h1 className="text-4xl font-bold lg:text-5xl">
            {userData.username}
          </h1>

          <div className="mt-4 flex flex-row items-center gap-x-4 text-lg font-medium">
            <span
              className="cursor-pointer transition-colors hover:text-black hover:underline"
              onClick={() => handleOpenModal('followers')}
            >
              <strong>{userData.followersCount || 0}</strong> followers
            </span>
            <span className="text-gray-300">•</span>
            <span
              className="cursor-pointer transition-colors hover:text-black hover:underline"
              onClick={() => handleOpenModal('following')}
            >
              <strong>{userData.following?.length || 0}</strong> following
            </span>
          </div>
        </div>

        {/* Przyciski Akcji */}
        {/* Przyciski Akcji */}
        <div className="mt-6 flex items-center justify-center gap-3">
          {/* AKTYWNY Przycisk Udostępniania */}
          <ShareButton profileUrl={window.location.href} />

          {/* Główny przycisk Follow */}
          {/* ... tutaj reszta Twojego kodu ... */}

          {/* Główny przycisk Follow */}
          {currentUser && (
            <button
              onClick={handleFollowToggle}
              disabled={isFollowLoading}
              className={`h-12 rounded-full px-8 font-bold transition-colors disabled:opacity-50 ${
                isFollowing
                  ? 'bg-[#f1f1f1] hover:bg-[#e2e2e2]'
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

      <PostGrid
        items={items}
        deviceType={deviceType}
        emptyMessage="This user hasn't posted anything yet."
      />
      <UserListModal
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        type={modalType}
        users={modalUsers}
        isLoading={isModalLoading}
      />
      <InfiniteScrollTrigger
        hasMore={hasMore}
        isLoading={isLoading}
        isFetchingMore={isFetchingMore}
        onLoadMore={loadMorePosts}
      />
    </main>
  );
}

export default UserPage;
