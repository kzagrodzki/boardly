import React, { useState, useEffect, useMemo } from 'react';
import PostCard from '../components/postCard';
import useDeviceType from '../components/deviceType';

import { db } from '../firebase';
// ZMIANA: Dodano 'documentId', który pozwala szukać dokumentów po ich ID
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  documentId,
} from 'firebase/firestore';

import { useAuth } from '../context/AuthContext';

function SavedPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const deviceType = useDeviceType();

  const { currentUser } = useAuth();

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

        // Jeśli tablica jest pusta, przerywamy - nie ma polubionych postów
        if (likedPostIds.length === 0) {
          setItems([]);
          setIsLoading(false);
          return;
        }

        // 2. POBIERAMY FAKTYCZNE POSTY Z BAZY
        // Ucinamy do 30 elementów (limit Firebase dla klauzuli 'in')
        const safeIds = likedPostIds.slice(0, 30);

        const qPosts = query(
          collection(db, 'posts'),
          where(documentId(), 'in', safeIds),
        );
        const postsSnap = await getDocs(qPosts);

        // Firebase operator 'in' nie gwarantuje zwrócenia wyników w kolejności zapytania.
        // Dlatego zapisujemy posty do mapy, a potem układamy je ręcznie według kolejności "paragonów".
        const postsMap = {};
        postsSnap.docs.forEach((doc) => {
          const data = doc.data();
          postsMap[doc.id] = {
            id: doc.id,
            title: data.title,
            image: data.imageUrl,
            tags: data.tags,
          };
        });

        // Układamy posty w ostatecznej, posortowanej po dacie polubienia kolejności
        const sortedPosts = safeIds.map((id) => postsMap[id]).filter(Boolean);

        setItems(sortedPosts);
      } catch (error) {
        console.error('Błąd przy pobieraniu polubionych postów: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLikedPosts();
  }, [currentUser]);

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
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold text-gray-500">
        Please log in to view your saved ideas.
      </main>
    );
  }

  return (
    <main className="flex h-full w-full flex-col items-center pt-6 font-Outfit lg:pt-12">
      {items.length === 0 ? (
        <div className="mt-10 text-xl font-medium text-gray-500">
          You haven't liked any posts yet.
        </div>
      ) : (
        <div className="flex w-full justify-center gap-x-3 px-3 lg:gap-x-8 lg:px-8">
          {columnsData.map((columnItems, colIndex) => (
            <div
              key={colIndex}
              className="flex w-0 flex-1 flex-col gap-y-3 lg:max-w-[340px] lg:gap-y-8"
            >
              {columnItems.map((item, i) => (
                <PostCard key={item.id} {...item} deviceType={deviceType} />
              ))}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default SavedPage;
