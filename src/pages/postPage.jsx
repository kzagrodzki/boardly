import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { db, storage } from '../firebase';
import { ref, deleteObject } from 'firebase/storage';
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
  startAfter, // <-- Dodane do paginacji
} from 'firebase/firestore';

import PostGrid from '../components/postGrid';
import useDeviceType from '../components/deviceType';

import { useAuth } from '../context/AuthContext';

import AuthModal from '../components/AuthModal'; // <--- DODAJ TO
import DeletePostModal from '../components/deletePostModal';
import InfiniteScrollTrigger from '../components/infiniteScrollTrigger'; // <-- Nasz nowy komponent do paginacji

function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { currentUser } = useAuth();

  const [post, setPost] = useState(null);
  const [similarPosts, setSimilarPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLikeLoading, setIsLikeLoading] = useState(false);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // --- DYNAMICZNY LIMIT ZALEŻNY OD URZĄDZENIA ---
  const deviceType = useDeviceType();
  const POSTS_LIMIT =
    deviceType === 'tablet' ? 9 : deviceType === 'desktop' ? 15 : 9;

  // --- NOWE STANY DO PAGINACJI ---
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchKeys, setSearchKeys] = useState([]);

  const tagColor = [
    '#691A25',
    '#008066',
    '#FF00AA',
    '#FFD900',
    '#FF5900',
    '#B8B8B8',
  ];
  const [availableColors] = useState(tagColor);

  useEffect(() => {
    const fetchPostData = async () => {
      setIsLoading(true);
      try {
        // --- ETAP 1: POBIERANIE GŁÓWNEGO POSTA ---
        const docRef = doc(db, 'posts', id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          // console.error('Nie znaleziono takiego dokumentu!');
          setIsLoading(false);
          return;
        }

        const mainPostData = docSnap.data();

        const postLikes = mainPostData.likes || [];
        setLikeCount(postLikes.length);

        if (currentUser) {
          setIsLiked(postLikes.includes(currentUser.uid));
        }

        const authorData = {
          username: mainPostData.authorName || 'user',
          photoURL: mainPostData.authorPhoto || '/icons/defaultProfilePic.svg',
          authorId: mainPostData.authorId,
        };

        setPost({ id: docSnap.id, ...mainPostData, authorData });

        // --- ETAP 2: POBIERANIE PODOBNYCH POSTÓW (bez lokalnego overlap) ---
        const mainKeywords = mainPostData.searchKeywords || [];

        if (mainKeywords.length > 0) {
          const keywordsToSearch = mainKeywords.slice(0, 10);
          setSearchKeys(keywordsToSearch); // Zapisujemy by użyć w Infinite Scrollu

          const q = query(
            collection(db, 'posts'),
            where('searchKeywords', 'array-contains-any', keywordsToSearch),
            limit(POSTS_LIMIT), // Użycie dynamicznego limitu
          );

          const querySnapshot = await getDocs(q);

          let fetchedPosts = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            title: doc.data().title,
            image: doc.data().imageUrl,
            tags: doc.data().tags || [],
            searchKeywords: doc.data().searchKeywords || [],
            imageRatio: doc.data().imageRatio,
          }));

          fetchedPosts = fetchedPosts.filter((p) => p.id !== id);

          setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
          setHasMore(querySnapshot.docs.length === POSTS_LIMIT);

          setSimilarPosts(fetchedPosts);
        } else {
          // Fallback, gdy post nie ma tagów
          const fallbackQ = query(
            collection(db, 'posts'),
            orderBy('createdAt', 'desc'),
            limit(POSTS_LIMIT), // Użycie dynamicznego limitu
          );
          const fallbackSnap = await getDocs(fallbackQ);
          const fallbackPosts = fallbackSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          setLastDoc(fallbackSnap.docs[fallbackSnap.docs.length - 1] || null);
          setHasMore(fallbackSnap.docs.length === POSTS_LIMIT);
          setSimilarPosts(fallbackPosts.filter((p) => p.id !== id));
        }
      } catch (error) {
        // console.error('Błąd podczas pobierania posta:', error);
      } finally {
        setIsLoading(false);
        // console.log('test');

        // console.log(getOptimizedImageUrl(post.imageUrl, deviceType));
      }
    };

    fetchPostData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, currentUser]); // Omijamy POSTS_LIMIT w zależnościach, aby nie wywoływać re-fetchu przy resize okna

  const getOptimizedImageUrl = (originalUrl, deviceType) => {
    if (!originalUrl) return '';

    // Wybieramy odpowiedni sufiks na podstawie urządzenia
    let suffix = '_1000x1000'; // Domyślnie desktop

    if (deviceType === 'mobile') {
      suffix = '_400x700';
    } else if (deviceType === 'tablet') {
      suffix = '_800x800';
    }

    // POPRAWKA: Wymuszamy rozszerzenie .webp (zgodnie z tym co generuje wtyczka)
    // Zamiast $1 (stare rozszerzenie), wpisujemy .webp
    let url = originalUrl.replace(/(\.[\w\d]+)(\?.*)?$/i, `${suffix}.webp$2`);

    // POPRAWKA: Linia poniżej musi być zakomentowana,
    // bo miniaturki są w folderze posts/, a nie posts/thumbnails/
    // url = url.replace('posts%2F', 'posts%2Fthumbnails%2F');

    return url;
  };

  // --- FUNKCJA ŁADUJĄCA KOLEJNE PODOBNE POSTY ---
  const loadMoreSimilarPosts = async () => {
    if (isFetchingMore || !hasMore || !lastDoc) return;
    setIsFetchingMore(true);

    try {
      let q;
      if (searchKeys.length > 0) {
        q = query(
          collection(db, 'posts'),
          where('searchKeywords', 'array-contains-any', searchKeys),
          startAfter(lastDoc),
          limit(POSTS_LIMIT), // Użycie dynamicznego limitu
        );
      } else {
        q = query(
          collection(db, 'posts'),
          orderBy('createdAt', 'desc'),
          startAfter(lastDoc),
          limit(POSTS_LIMIT), // Użycie dynamicznego limitu
        );
      }

      const querySnapshot = await getDocs(q);

      let newPosts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        title: doc.data().title,
        image: doc.data().imageUrl,
        tags: doc.data().tags || [],
        imageRatio: doc.data().imageRatio,
      }));

      newPosts = newPosts.filter((p) => p.id !== id);

      setLastDoc(querySnapshot.docs[querySnapshot.docs.length - 1] || null);
      setHasMore(querySnapshot.docs.length === POSTS_LIMIT);
      setSimilarPosts((prev) => [...prev, ...newPosts]);
    } catch (error) {
      // console.error('Błąd przy doładowywaniu podobnych postów:', error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  const ToggleLike = async () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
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
        await updateDoc(postRef, {
          likes: arrayRemove(currentUser.uid),
        });
        await deleteDoc(userLikeRef);

        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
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
      // console.error('Błąd podczas lajkowania posta:', error);
    } finally {
      setIsLikeLoading(false);
    }
  };

  const handleDeletePost = async () => {
    setIsDeleting(true);
    try {
      if (post.imageUrl) {
        // 1. Definiujemy wszystkie sufiksy z Twojej wtyczki
        const suffixes = ['_350x9999', '_400x700', '_800x800', '_1000x1000'];

        // 2. Dodajemy oryginalny link do listy usunięć (na wszelki wypadek, gdyby to było np. stare zdjęcie)
        const urlsToDelete = [post.imageUrl];

        // 3. Generujemy linki do miniaturek .webp (podobnie jak w getOptimizedImageUrl)
        suffixes.forEach((suffix) => {
          const thumbUrl = post.imageUrl.replace(
            /(\.[\w\d]+)(\?.*)?$/i,
            `${suffix}.webp$2`,
          );
          urlsToDelete.push(thumbUrl);
        });

        // 4. Tworzymy tablicę obietnic (Promises), aby usunąć wszystkie 5 plików równolegle!
        const deletePromises = urlsToDelete.map(async (url) => {
          try {
            const imageRef = ref(storage, url);
            await deleteObject(imageRef);
          } catch (storageError) {
            // Ciche ignorowanie błędu - jeśli plik (np. oryginał) został już wcześniej usunięty
            // przez wtyczkę, nie chcemy blokować usuwania reszty plików i posta.
          }
        });

        // Czekamy, aż Firebase spróbuje usunąć wszystkie pliki
        await Promise.all(deletePromises);
      }

      // 5. Na koniec usuwamy sam dokument posta z bazy Firestore
      await deleteDoc(doc(db, 'posts', post.id));

      setShowDeleteModal(false);
      navigate('/');
    } catch (error) {
      alert('Wystąpił błąd. Nie udało się usunąć posta.');
      setIsDeleting(false);
      setShowDeleteModal(false);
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
          <div
            className="post-image-box relative mx-auto mt-2 flex-shrink-0 overflow-hidden rounded-[20px] bg-[#DBDBDB50] lg:mx-0 lg:mt-0 lg:px-0"
            style={{
              '--original-ratio': post.imageRatio || 1,
              '--inverse-ratio': 1 / (post.imageRatio || 1),
            }}
          >
            <img
              src={getOptimizedImageUrl(post.imageUrl, deviceType)}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
              alt={post.title}
            />

            {currentUser && currentUser.uid === post.authorData.authorId && (
              <button
                onClick={() => setShowDeleteModal(true)}
                disabled={isDeleting}
                className="absolute right-4 top-4 rounded-full bg-black/40 p-2.5 backdrop-blur-md transition-all hover:bg-red-500/90 disabled:opacity-50"
                title="Delete Post"
              >
                {isDeleting ? (
                  <span className="text-xs text-white">Trwa...</span>
                ) : (
                  <svg
                    className="h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                )}
              </button>
            )}
          </div>

          <div className="flex w-min shrink-0 flex-col items-start font-Outfit lg:w-[min(30vw,370px)] lg:gap-y-4 lg:p-3 lg:pt-16">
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

          {/* TRIGGER DO INFINITE SCOLL W PODOBNYCH POSTACH */}
          <InfiniteScrollTrigger
            hasMore={hasMore}
            isLoading={isLoading}
            isFetchingMore={isFetchingMore}
            onLoadMore={loadMoreSimilarPosts}
          />
        </div>
      )}

      <DeletePostModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        isDeleting={isDeleting}
        postTitle={post.title}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </main>
  );
}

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
