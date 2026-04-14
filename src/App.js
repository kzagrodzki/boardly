import React, { useState, useEffect, useRef } from 'react';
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

import InfiniteScrollTrigger from './components/infiniteScrollTrigger';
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

  const POSTS_LIMIT = deviceType === 'tablet' ? 10 : 8;
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  // Ukryte stany paginacji (nie powodują migania ekranu)
  const paginationInfo = useRef({
    foryou: { lastDoc: null, hasMore: true },
    following: { lastDoc: null, hasMore: true },
    search: { lastDoc: null, hasMore: true },
  });
  const currentSearchRef = useRef('');

  const fetchPosts = async (isLoadMore = false) => {
    const activeKey = searchKeyword ? 'search' : activeTab;
    const pag = paginationInfo.current[activeKey];

    if (isLoadMore && (!pag.hasMore || isFetchingMore)) return;

    if (!isLoadMore) {
      if (activeKey === 'search') {
        if (searchKeyword !== currentSearchRef.current) {
          currentSearchRef.current = searchKeyword;
          paginationInfo.current.search = { lastDoc: null, hasMore: true };
        } else if (searchResults !== null) {
          setIsLoading(false);
          return;
        }
      } else if (activeKey === 'foryou' && forYouPosts !== null) {
        setIsLoading(false);
        return;
      } else if (activeKey === 'following' && followingPosts !== null) {
        setIsLoading(false);
        return;
      }
    }

    if (isLoadMore) setIsFetchingMore(true);
    else setIsLoading(true);

    try {
      let baseQuery;

      if (activeKey === 'search') {
        baseQuery = query(
          collection(db, 'posts'),
          where('searchKeywords', 'array-contains', searchKeyword),
          orderBy('createdAt', 'desc'),
        );
      } else if (activeKey === 'foryou') {
        baseQuery = query(
          collection(db, 'posts'),
          orderBy('createdAt', 'desc'),
        );
      } else if (activeKey === 'following') {
        const user = auth?.currentUser;
        if (!user) {
          setFollowingPosts([]);
          pag.hasMore = false;
          setIsLoading(false);
          return;
        }
        const userDocSnap = await getDoc(doc(db, 'users', user.uid));
        const followedIds = userDocSnap.exists()
          ? userDocSnap.data().following || []
          : [];

        if (followedIds.length > 0) {
          baseQuery = query(
            collection(db, 'posts'),
            where('authorId', 'in', followedIds.slice(0, 30)),
            orderBy('createdAt', 'desc'),
          );
        } else {
          setFollowingPosts([]);
          pag.hasMore = false;
          setIsLoading(false);
          return;
        }
      }

      let finalQuery =
        isLoadMore && pag.lastDoc
          ? query(baseQuery, startAfter(pag.lastDoc), limit(POSTS_LIMIT))
          : query(baseQuery, limit(POSTS_LIMIT));

      const querySnapshot = await getDocs(finalQuery);
      const postsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        title: doc.data().title,
        image: doc.data().imageUrl,
        tags: doc.data().tags,
        imageRatio: doc.data().imageRatio,
      }));

      pag.lastDoc = querySnapshot.docs[querySnapshot.docs.length - 1] || null;
      pag.hasMore = querySnapshot.docs.length === POSTS_LIMIT;

      if (activeKey === 'search')
        setSearchResults((prev) =>
          isLoadMore ? [...(prev || []), ...postsData] : postsData,
        );
      else if (activeKey === 'foryou')
        setForYouPosts((prev) =>
          isLoadMore ? [...(prev || []), ...postsData] : postsData,
        );
      else
        setFollowingPosts((prev) =>
          isLoadMore ? [...(prev || []), ...postsData] : postsData,
        );
    } catch (error) {
      console.error('Błąd przy pobieraniu postów: ', error);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchPosts(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, searchKeyword]);

  // Wybieramy co wyświetlić (wyszukiwanie ma najwyższy priorytet)
  const currentItemsToDisplay = searchKeyword
    ? searchResults
    : activeTab === 'foryou'
      ? forYouPosts
      : followingPosts;

  const itemsToMap = currentItemsToDisplay || [];

  const activeKey = searchKeyword ? 'search' : activeTab;
  const currentHasMore = paginationInfo.current[activeKey]?.hasMore;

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
      {/* OTO TWÓJ NOWY KOMPONENT DO INFINITY SCOLLA */}
      <InfiniteScrollTrigger
        hasMore={currentHasMore}
        isLoading={isLoading}
        isFetchingMore={isFetchingMore}
        onLoadMore={() => fetchPosts(true)}
      />
    </main>
  );
}

export default App;
