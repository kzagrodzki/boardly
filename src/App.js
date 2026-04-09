import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { db, auth } from './firebase';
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

import SkeletonGrid from './components/skeletonGrid';
import PostGrid from './components/postGrid';
import useDeviceType from './components/deviceType';

function App() {
  const [forYouPosts, setForYouPosts] = useState(null);
  const [followingPosts, setFollowingPosts] = useState(null);

  // NOWY STAN SPECJALNIE DLA WYNIKÓW Z CAŁEJ BAZY
  const [searchResults, setSearchResults] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('foryou');

  const deviceType = useDeviceType();

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  // Pobieramy słowo z linku, ucinamy spacje i zmieniamy na małe litery
  const searchKeyword = searchParams.get('search')?.toLowerCase().trim() || '';

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        let q;

        // --- 1. ZAPYTANIE WYSZUKUJĄCE (Przeszukuje całą bazę serwerowo!) ---
        if (searchKeyword) {
          q = query(
            collection(db, 'posts'),
            where('searchKeywords', 'array-contains', searchKeyword),
            orderBy('createdAt', 'desc'),
          );
        }
        // --- 2. ZAPYTANIE DLA ZAKŁADKI "FOR YOU" ---
        else if (activeTab === 'foryou') {
          if (forYouPosts !== null) {
            setIsLoading(false);
            return;
          }
          q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
        }
        // --- 3. ZAPYTANIE DLA ZAKŁADKI "FOLLOWING" ---
        else {
          if (followingPosts !== null) {
            setIsLoading(false);
            return;
          }
          const user = auth?.currentUser;

          if (!user) {
            setFollowingPosts([]);
            setIsLoading(false);
            return;
          }

          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);

          let followedUsersIds = [];
          if (userDocSnap.exists()) {
            followedUsersIds = userDocSnap.data().following || [];
          }

          if (followedUsersIds.length > 0) {
            const safeFollowedIds = followedUsersIds.slice(0, 30);
            q = query(
              collection(db, 'posts'),
              where('authorId', 'in', safeFollowedIds),
              orderBy('createdAt', 'desc'),
            );
          } else {
            setFollowingPosts([]);
            setIsLoading(false);
            return;
          }
        }

        // FAKTYCZNE POBRANIE DANYCH Z BAZY
        const querySnapshot = await getDocs(q);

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

        // Zapisujemy do właściwego stanu
        if (searchKeyword) {
          setSearchResults(postsData);
        } else if (activeTab === 'foryou') {
          setForYouPosts(postsData);
        } else {
          setFollowingPosts(postsData);
        }
      } catch (error) {
        console.error('Błąd przy pobieraniu postów: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [activeTab, searchKeyword, forYouPosts, followingPosts]);

  // Wybieramy co wyświetlić (wyszukiwanie ma najwyższy priorytet)
  const currentItemsToDisplay = searchKeyword
    ? searchResults
    : activeTab === 'foryou'
      ? forYouPosts
      : followingPosts;

  const itemsToMap = currentItemsToDisplay || [];

  return (
    <main className="flex h-full w-full flex-col items-center justify-center">
      {/* SEKCJA ZAKŁADEK (Ukrywamy je, gdy jesteśmy w trybie wyszukiwania) */}
      {!searchKeyword && (
        <div className="mb-4 mt-4 flex flex-col font-Outfit">
          <div className="relative flex w-fit text-xl font-normal text-gray-500">
            <button
              onClick={() => setActiveTab('foryou')}
              className={`w-24 pb-2 text-center transition-colors ${
                activeTab === 'foryou'
                  ? 'font-bold text-black'
                  : 'hover:text-black'
              }`}
            >
              For You
            </button>

            <button
              onClick={() => setActiveTab('following')}
              className={`w-28 pb-2 text-center transition-colors ${
                activeTab === 'following'
                  ? 'font-bold text-black'
                  : 'hover:text-black'
              }`}
            >
              Following
            </button>

            <div
              className={`absolute bottom-0 h-[2px] bg-black transition-all duration-300 ease-in-out ${
                activeTab === 'foryou' ? 'left-0 w-24' : 'left-24 w-28'
              }`}
            />
          </div>
          <div className="h-[1px] w-full bg-gray-200" />
        </div>
      )}

      {/* --- ZMIANA: INTELIGENTNY NAGŁÓWEK WYNIKÓW WYSZUKIWANIA --- */}
      {searchKeyword && (
        <div className="mb-7 mt-4 flex w-full flex-col items-center">
          <p className="font-Outfit font-medium text-gray-500">
            {currentItemsToDisplay &&
            currentItemsToDisplay.length === 0 &&
            !isLoading
              ? `No matches found for "${searchKeyword}"`
              : `Showing matches for "${searchKeyword}"`}
          </p>
        </div>
      )}

      {/* RENDEROWANIE POSTÓW */}
      {currentItemsToDisplay === null ||
      (isLoading && currentItemsToDisplay.length === 0) ? (
        // <SkeletonGrid deviceType={deviceType} />
        <div></div>
      ) : (
        <PostGrid
          items={itemsToMap}
          deviceType={deviceType}
          emptyMessage={
            activeTab === 'following'
              ? "You aren't following anyone yet."
              : 'No posts found.'
          }
        />
      )}
    </main>
  );
}

export default App;
