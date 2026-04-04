import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { db } from '../firebase';
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  where,
  updateDoc,
  arrayUnion,
  arrayRemove,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

import PostGrid from '../components/postGrid';

import useDeviceType from '../components/deviceType';
import { useAuth } from '../context/AuthContext';

function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Pobieramy zalogowanego użytkownika
  const { currentUser } = useAuth();

  const [post, setPost] = useState(null);
  const [similarPosts, setSimilarPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- NOWE STANY DO OBSŁUGI LAJKÓW ---
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLikeLoading, setIsLikeLoading] = useState(false);

  const deviceType = useDeviceType();

  const tagColor = [
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#B8B8B8',
  ];
  const [availableColors, setAvailableColors] = useState(tagColor);

  useEffect(() => {
    const fetchPostData = async () => {
      setIsLoading(true);
      try {
        const docRef = doc(db, 'posts', id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          console.error('Nie znaleziono takiego dokumentu!');
          setIsLoading(false);
          return;
        }

        const mainPostData = docSnap.data();

        // ODCZYT LAJKÓW Z BAZY
        const postLikes = mainPostData.likes || [];
        setLikeCount(postLikes.length);

        // Sprawdzamy czy my (zalogowany user) już lajkowaliśmy ten post
        if (currentUser) {
          setIsLiked(postLikes.includes(currentUser.uid));
        }

        // --- PODEJŚCIE NoSQL: DENORMALIZACJA ---
        // Pobieramy dane autora bezpośrednio z dokumentu posta.
        // Brak dodatkowych zapytań do kolekcji 'users'!
        const authorData = {
          username: mainPostData.authorName || 'user',
          photoURL: mainPostData.authorPhoto || '/icons/defaultProfilePic.svg',
        };

        setPost({ id: docSnap.id, ...mainPostData, authorData });

        // --- POBIERANIE PODOBNYCH POSTÓW (bez zmian) ---
        const mainTags = mainPostData.tags || [];

        if (mainTags.length > 0) {
          const tagsToSearch = mainTags.slice(0, 10);
          const q = query(
            collection(db, 'posts'),
            where('tags', 'array-contains-any', tagsToSearch),
            limit(20),
          );

          const querySnapshot = await getDocs(q);

          let fetchedPosts = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            title: doc.data().title,
            image: doc.data().imageUrl,
            tags: doc.data().tags || [],
            imageRatio: doc.data().imageRatio,
          }));

          fetchedPosts = fetchedPosts.filter((p) => p.id !== id);

          fetchedPosts.sort((a, b) => {
            const aOverlap = a.tags.filter((tag) =>
              mainTags.includes(tag),
            ).length;
            const bOverlap = b.tags.filter((tag) =>
              mainTags.includes(tag),
            ).length;
            return bOverlap - aOverlap;
          });

          setSimilarPosts(fetchedPosts.slice(0, 10));
        } else {
          const fallbackQ = query(
            collection(db, 'posts'),
            orderBy('createdAt', 'desc'),
            limit(10),
          );
          const fallbackSnap = await getDocs(fallbackQ);
          const fallbackPosts = fallbackSnap.docs.map((doc) => ({
            id: doc.id,
            title: doc.data().title,
            image: doc.data().imageUrl,
            imageRatio: doc.data().imageRatio,
          }));
          setSimilarPosts(fallbackPosts.filter((p) => p.id !== id));
        }
      } catch (error) {
        console.error('Błąd podczas pobierania posta:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPostData();
  }, [id, currentUser]);

  // ZAAWANSOWANA LOGIKA PRZYCISKU LAJKOWANIA
  const ToggleLike = async () => {
    if (!currentUser) {
      alert('Please log in to like this post.');
      return;
    }

    if (isLikeLoading) return;
    setIsLikeLoading(true);

    try {
      const postRef = doc(db, 'posts', post.id);
      const userLikeRef = doc(
        db,
        'users',
        currentUser.uid,
        'userLikes',
        post.id,
      );

      if (isLiked) {
        // ODLAJKOWANIE
        await updateDoc(postRef, {
          likes: arrayRemove(currentUser.uid),
        });
        await deleteDoc(userLikeRef);

        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
        // LAJKOWANIE
        await updateDoc(postRef, {
          likes: arrayUnion(currentUser.uid),
        });
        await setDoc(userLikeRef, {
          postId: post.id,
          likedAt: serverTimestamp(),
        });

        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error('Błąd podczas lajkowania posta:', error);
    } finally {
      setIsLikeLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold">
        {/* Ładowanie posta... */}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center font-Outfit text-2xl font-bold text-red-500">
        Nie znaleziono posta.
      </div>
    );
  }

  return (
    <main className="w-full">
      <div className="flex flex-col items-center justify-between lg:pt-20">
        <div className="flex flex-col lg:mx-0 lg:flex-row">
          <img
            src={post.imageUrl}
            className="lg:max-[700px] mx-auto mt-2 h-auto max-h-[66vh] w-auto max-w-[calc(100%-16px)] rounded-[20px] lg:mx-0 lg:mt-0 lg:max-w-[50vw]"
            alt={post.title}
          />

          <div className="flex w-min flex-col items-start font-Outfit lg:w-[min(30vw,370px)] lg:gap-y-4 lg:p-3 lg:pt-16">
            <div className="my-3 flex w-screen flex-row justify-between px-4 lg:my-0 lg:w-full lg:px-0">
              <div className="flex w-min flex-col gap-y-1 lg:gap-y-2">
                <span className="text-nowrap text-[26px] font-bold leading-[80%] md:text-4xl lg:text-wrap lg:break-words lg:text-5xl">
                  {post.title}
                </span>

                <span
                  className="flex cursor-pointer flex-row items-center gap-1 text-lg font-medium transition-opacity hover:opacity-80 md:text-2xl lg:text-3xl"
                  onClick={() => navigate(`/user/${post.authorData.username}`)}
                >
                  <img
                    src={post.authorData.photoURL}
                    alt="Profile"
                    className="aspect-square h-6 rounded-full shadow-sm lg:h-8"
                  />
                  {post.authorData.username}
                </span>
              </div>
              <div className="flex flex-1 flex-row-reverse gap-x-1 lg:items-center">
                <img
                  src={
                    isLiked ? '/icons/heartRed.svg' : '/icons/heartBlack.svg'
                  }
                  onClick={ToggleLike}
                  className={`aspect-square h-8 cursor-pointer transition-transform active:scale-90 md:h-10 lg:h-11 ${isLikeLoading ? 'opacity-50' : 'opacity-100'}`}
                  alt="Like"
                />
                <span className="text-2xl font-semibold md:text-3xl lg:text-4xl">
                  {likeCount}
                </span>
              </div>
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="flex w-full flex-wrap justify-center gap-1 px-4 lg:justify-normal lg:px-0">
                {post.tags.map((tag, index) => (
                  <Tag
                    key={index}
                    tagName={tag}
                    color={availableColors[index % availableColors.length]}
                    i={index}
                    // --- ZMIANA: PRZEKAZUJEMY FUNKCJĘ KLIKNIĘCIA DO TAGU ---
                    onClick={() =>
                      navigate(`/home?search=${encodeURIComponent(tag)}`)
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {similarPosts.length > 0 && (
        <div className="mt-1 flex flex-wrap justify-center rounded-t-[20px]">
          <div className="my-3 flex w-full flex-col items-center lg:mb-6 lg:mt-9">
            <span className="font-Outfit text-[30px] font-medium lg:text-[40px]">
              Similar Posts:
            </span>
          </div>
          <PostGrid
            items={similarPosts}
            deviceType={deviceType}
            desktopColumns={5}
            colMaxWidth="lg:max-w-[320px]"
          />
        </div>
      )}
    </main>
  );
}

// --- ZMIANA: DODANO WŁAŚCIWOŚĆ onClick DO KOMPONENTU Tag ---
function Tag({ tagName, color, i, onClick }) {
  return (
    <span
      onClick={onClick}
      style={{ backgroundColor: color }}
      className="flex cursor-pointer items-center gap-3 text-nowrap rounded-[10px] px-4 py-2 font-Outfit text-base font-bold text-white transition-opacity hover:opacity-80 md:text-2xl"
    >
      {tagName}
    </span>
  );
}

export default PostPage;
