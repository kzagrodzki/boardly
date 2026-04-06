import { db } from '../firebase';
import {
  doc,
  collection,
  query,
  where,
  getDocs,
  writeBatch,
} from 'firebase/firestore';

export const updateUserProfileInDB = async (uid, newUsername, newPhotoURL) => {
  const batch = writeBatch(db);

  // 1. Aktualizacja głównego dokumentu usera
  const userDocRef = doc(db, 'users', uid);
  batch.set(
    userDocRef,
    {
      username: newUsername,
      photoURL: newPhotoURL || '',
    },
    { merge: true },
  );

  // 2. Szukamy wszystkich postów tego autora
  const postsRef = collection(db, 'posts');
  const qPosts = query(postsRef, where('authorId', '==', uid));
  const postsSnapshot = await getDocs(qPosts);

  // 3. Dla każdego znalezionego posta dodajemy operację update do batcha
  postsSnapshot.forEach((postDoc) => {
    batch.update(postDoc.ref, {
      authorName: newUsername,
      authorPhoto: newPhotoURL || '',
    });
  });

  // 4. Wykonujemy wszystkie operacje naraz
  await batch.commit();
};
