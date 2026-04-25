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

  const userDocRef = doc(db, 'users', uid);
  batch.set(
    userDocRef,
    {
      username: newUsername,
      photoURL: newPhotoURL || '',
    },
    { merge: true },
  );

  const postsRef = collection(db, 'posts');
  const qPosts = query(postsRef, where('authorId', '==', uid));
  const postsSnapshot = await getDocs(qPosts);

  postsSnapshot.forEach((postDoc) => {
    batch.update(postDoc.ref, {
      authorName: newUsername,
      authorPhoto: newPhotoURL || '',
    });
  });

  await batch.commit();
};
