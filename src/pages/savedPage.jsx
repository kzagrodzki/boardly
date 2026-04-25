import React, { useState, useEffect } from 'react';

import { db } from '../firebase';
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  documentId,
} from 'firebase/firestore';

import PostGrid from '../components/postGrid';
import InfiniteScrollTrigger from '../components/infiniteScrollTrigger'; // Upewnij się co do wielkości liter w nazwie pliku u siebie
import useDeviceType from '../components/deviceType';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal'; // <-- Dodany import modalu

function SavedPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const deviceType = useDeviceType();

  const { currentUser } = useAuth();

  // NOWE STANY DO PAGINACJI
  const [allSavedIds, setAllSavedIds] = useState([]); // Trzymamy wszystkie "paragony" z bazy
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const POSTS_LIMIT = 15;

  // STAN DO MODALU LOGOWANIA
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const fetchLikedPosts = async () => {
      if (!currentUser) {
        setItems([]);
        setIsLoading(false);
        return;
      }

      try {
        // 1. POBIERAMY "PARAGONY" LAJKÓW (posortowane chronologicznie)
        const userLikesRef = collection(
          db,
          'users',
          currentUser.uid,
          'userLikes',
        );
        const qLikes = query(userLikesRef, orderBy('likedAt', 'desc'));
        const likesSnap = await getDocs(qLikes);

        // Wyciągamy same ID postów, ułożone od najnowszego polubienia
        const likedPostIds = likesSnap.docs.map((doc) => doc.data().postId);

        // Zapisujemy pełną listę "paragonów" do stanu (dla paginacji w przyszłości)
        setAllSavedIds(likedPostIds);

        // Jeśli tablica jest pusta, przerywamy - nie ma polubionych postów
        if (likedPostIds.length === 0) {
          setItems([]);
          setHasMore(false);
          setIsLoading(false);
          return;
        }

        // 2. POBIERAMY PIERWSZĄ PACZKĘ POSTÓW Z BAZY (Limit: 15)
        const safeIds = likedPostIds.slice(0, POSTS_LIMIT);

        const qPosts = query(
          collection(db, 'posts'),
          where(documentId(), 'in', safeIds),
        );
        const postsSnap = await getDocs(qPosts);

        // Firebase operator 'in' nie gwarantuje zwrócenia wyników w kolejności zapytania.
        // Dlatego zapisujemy posty do mapy, a potem układamy je ręcznie według kolejności.
        const postsMap = {};
        postsSnap.docs.forEach((doc) => {
          const data = doc.data();
          postsMap[doc.id] = {
            id: doc.id,
            title: data.title,
            image: data.imageUrl,
            tags: data.tags,
            imageRatio: data.imageRatio,
          };
        });

        // Układamy posty w ostatecznej, posortowanej po dacie polubienia kolejności
        const sortedPosts = safeIds.map((id) => postsMap[id]).filter(Boolean);

        setItems(sortedPosts);

        // Sprawdzamy czy w "szafie" zostało jeszcze więcej IDków na później
        setHasMore(likedPostIds.length > POSTS_LIMIT);
      } catch (error) {
        // console.error('Błąd przy pobieraniu polubionych postów: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLikedPosts();
  }, [currentUser]);

  // FUNKCJA DOCIĄGAJĄCA KOLEJNE POSTY
  const loadMorePosts = async () => {
    if (isFetchingMore || !hasMore) return;
    setIsFetchingMore(true);

    // Bierzemy kolejną paczkę IDków (od obecnej długości + 15 kolejnych)
    const currentLength = items.length;
    const nextIds = allSavedIds.slice(
      currentLength,
      currentLength + POSTS_LIMIT,
    );

    if (nextIds.length === 0) {
      setHasMore(false);
      setIsFetchingMore(false);
      return;
    }

    try {
      const qPosts = query(
        collection(db, 'posts'),
        where(documentId(), 'in', nextIds),
      );
      const postsSnap = await getDocs(qPosts);

      const postsMap = {};
      postsSnap.docs.forEach((doc) => {
        const data = doc.data();
        postsMap[doc.id] = {
          id: doc.id,
          title: data.title,
          image: data.imageUrl,
          tags: data.tags,
          imageRatio: data.imageRatio,
        };
      });

      // Znowu ręczne sortowanie, aby zgadzało się z czasem lajkowania
      const sortedPosts = nextIds.map((id) => postsMap[id]).filter(Boolean);

      // Dodajemy nową paczkę do istniejących postów
      setItems((prev) => [...prev, ...sortedPosts]);

      // Sprawdzamy czy zostało jeszcze coś do pobrania
      setHasMore(allSavedIds.length > currentLength + nextIds.length);
    } catch (error) {
      // console.error(error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold">
        {/* Loading... */}
      </main>
    );
  }

  // NOWY WIDOK DLA NIEZALOGOWANYCH
  if (!currentUser) {
    return (
      <main className="flex h-[calc(100vh-80px)] w-full items-center justify-center font-Outfit">
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <h1 className="text-3xl font-bold lg:text-4xl">Oops!</h1>
          <p className="text-xl font-medium text-gray-500">
            You must be logged in to view your saved ideas.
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
    <main className="flex h-full w-full flex-col items-center pt-6 font-Outfit lg:pt-12">
      <PostGrid
        items={items}
        deviceType={deviceType}
        emptyMessage="You haven't liked any posts yet."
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

export default SavedPage;
