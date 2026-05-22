import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';

import { db, storage } from './firebases-config';
import { getAuthUser } from './firebases-auth';
import type { Artwork, ArtworkDraft } from '@/types/artwork';

const artworksCollection = collection(db, 'artworks');

export type UploadProgressHandler = (progress: number) => void;
type FirebaseErrorLike = { code?: string; message?: string };

function getArtworkDate(value: Artwork['createdAt']): Date {
  return value instanceof Date ? value : value.toDate();
}

function sortArtworksByNewest(artworks: Artwork[]): Artwork[] {
  return [...artworks].sort(
    (left, right) => getArtworkDate(right.createdAt).getTime() - getArtworkDate(left.createdAt).getTime(),
  );
}

function getArtworkUsername(data: DocumentData): string {
  const username = String(data.username ?? '').trim();

  if (username) {
    return username;
  }

  const legacyTitle = String(data.title ?? '').trim();
  if (legacyTitle) {
    return legacyTitle;
  }

  return 'Anonymous artist';
}

export function mapArtworkDocument(snapshot: QueryDocumentSnapshot<DocumentData>): Artwork {
  const data = snapshot.data();
  const likedBy = Array.isArray(data.likedBy)
    ? data.likedBy.filter((value): value is string => typeof value === 'string')
    : [];
  const location = {
    latitude: Number(data.location?.latitude ?? 0),
    longitude: Number(data.location?.longitude ?? 0),
    city: data.location?.city ? String(data.location.city) : undefined,
  };

  return {
    id: snapshot.id,
    imageUrl: String(data.imageUrl ?? ''),
    username: getArtworkUsername(data),
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    userId: String(data.userId ?? ''),
    likes: Number(data.likes ?? likedBy.length),
    likedBy,
    views: Number(data.views ?? 0),
    location,
  };
}

export function observeArtworks({
  onNext,
  onError,
}: {
  onNext: (artworks: Artwork[]) => void;
  onError: (error: FirestoreError) => void;
}): Unsubscribe {
  const artworksQuery = query(artworksCollection, orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    artworksQuery,
    (snapshot) => onNext(sortArtworksByNewest(snapshot.docs.map(mapArtworkDocument))),
    onError,
  );
}

export function observeUserArtworks({
  userId,
  onNext,
  onError,
}: {
  userId: string;
  onNext: (artworks: Artwork[]) => void;
  onError: (error: FirestoreError) => void;
}): Unsubscribe {
  const artworksQuery = query(artworksCollection, where('userId', '==', userId));

  return onSnapshot(
    artworksQuery,
    (snapshot) => onNext(sortArtworksByNewest(snapshot.docs.map(mapArtworkDocument))),
    onError,
  );
}

export async function createArtwork(
  draft: ArtworkDraft,
  onProgress?: UploadProgressHandler,
): Promise<string> {
  const user = await getAuthUser();
  await user.getIdToken(true);

  let imageUrl: string;
  try {
    imageUrl = await uploadArtworkImage(draft.imageUri, user.uid, onProgress);
  } catch (error) {
    throw toStorageUploadError(error, user.uid);
  }

  const username =
    user.displayName?.trim() || user.email?.split('@')[0]?.trim() || 'Anonymous artist';
  const document = await addDoc(artworksCollection, {
    imageUrl,
    username,
    createdAt: serverTimestamp(),
    userId: user.uid,
    likes: 0,
    likedBy: [],
    views: 0,
    location: {
      latitude: draft.location.latitude,
      longitude: draft.location.longitude,
      city: draft.location.city ?? null,
    },
  });

  return document.id;
}

export async function updateArtwork(
  artworkId: string,
  draft: Omit<ArtworkDraft, 'imageUri'> & { imageUri?: string },
  currentImageUrl?: string,
  onProgress?: UploadProgressHandler,
): Promise<void> {
  const user = await getAuthUser();
  await user.getIdToken(true);

  const nextImageUrl = draft.imageUri
    ? await uploadArtworkImageSafely(draft.imageUri, user.uid, onProgress)
    : currentImageUrl;

  const updates: {
    imageUrl?: string;
    username: string;
    location: {
      latitude: number;
      longitude: number;
      city: string | null;
    };
  } = {
    username:
      user.displayName?.trim() || user.email?.split('@')[0]?.trim() || 'Anonymous artist',
    location: {
      latitude: draft.location.latitude,
      longitude: draft.location.longitude,
      city: draft.location.city ?? null,
    },
  };

  if (nextImageUrl) {
    updates.imageUrl = nextImageUrl;
  }

  await updateDoc(doc(db, 'artworks', artworkId), updates);

  if (draft.imageUri && currentImageUrl && currentImageUrl !== nextImageUrl) {
    await deleteArtworkImage(currentImageUrl);
  }
}

export async function deleteArtwork(artwork: Artwork): Promise<void> {
  await deleteDoc(doc(db, 'artworks', artwork.id));
  await deleteArtworkImage(artwork.imageUrl);
}

export async function likeArtwork(artworkId: string, userId: string): Promise<void> {
  const artworkRef = doc(db, 'artworks', artworkId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(artworkRef);
    if (!snapshot.exists()) {
      throw new Error('Artwork not found.');
    }

    const data = snapshot.data();
    const likedBy = Array.isArray(data.likedBy)
      ? data.likedBy.filter((value): value is string => typeof value === 'string')
      : [];
    const hasLiked = likedBy.includes(userId);
    const nextLikedBy = hasLiked
      ? likedBy.filter((id) => id !== userId)
      : [...likedBy, userId];

    transaction.update(artworkRef, {
      likedBy: nextLikedBy,
      likes: nextLikedBy.length,
    });
  });
}

async function uploadArtworkImage(
  imageUri: string,
  userId: string,
  onProgress?: UploadProgressHandler,
): Promise<string> {
  const blob = await createBlobFromUri(imageUri);
  const fileExtension = getImageExtension(imageUri);
  const imageRef = ref(storage, `artworks/${userId}/${Date.now()}.${fileExtension}`);
  const uploadTask = uploadBytesResumable(imageRef, blob, {
    contentType: getImageContentType(fileExtension),
  });

  return new Promise((resolve, reject) => {
    const releaseBlob = () => {
      (blob as Blob & { close?: () => void }).close?.();
    };

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = snapshot.totalBytes
          ? snapshot.bytesTransferred / snapshot.totalBytes
          : 0;
        onProgress?.(progress);
      },
      (error) => {
        releaseBlob();
        reject(error);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          onProgress?.(1);
          resolve(downloadUrl);
        } catch (error) {
          reject(error);
        } finally {
          releaseBlob();
        }
      },
    );
  });
}

async function uploadArtworkImageSafely(
  imageUri: string,
  userId: string,
  onProgress?: UploadProgressHandler,
): Promise<string> {
  try {
    return await uploadArtworkImage(imageUri, userId, onProgress);
  } catch (error) {
    throw toStorageUploadError(error, userId);
  }
}

async function deleteArtworkImage(imageUrl?: string): Promise<void> {
  if (!imageUrl) {
    return;
  }

  try {
    await deleteObject(ref(storage, imageUrl));
  } catch {
    return;
  }
}

async function createBlobFromUri(imageUri: string): Promise<Blob> {
  try {
    const response = await fetch(imageUri);
    return await response.blob();
  } catch {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => resolve(xhr.response as Blob);
      xhr.onerror = () => reject(new TypeError('Unable to read the selected image.'));
      xhr.responseType = 'blob';
      xhr.open('GET', imageUri, true);
      xhr.send();
    });
  }
}

function getImageExtension(imageUri: string): string {
  const normalizedPath = imageUri.split('?')[0]?.split('#')[0] ?? '';
  const extension = normalizedPath.split('.').pop()?.toLowerCase() ?? '';

  switch (extension) {
    case 'heic':
    case 'heif':
    case 'jpeg':
    case 'jpg':
    case 'png':
    case 'webp':
      return extension;
    default:
      return 'jpg';
  }
}

function getImageContentType(fileExtension: string): string {
  switch (fileExtension) {
    case 'heic':
      return 'image/heic';
    case 'heif':
      return 'image/heif';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    default:
      return 'image/jpeg';
  }
}

function toStorageUploadError(error: unknown, userId: string): Error {
  const firebaseError = error as FirebaseErrorLike;

  if (
    firebaseError?.code === 'storage/unauthorized' ||
    firebaseError?.code === 'storage/unauthenticated'
  ) {
    return new Error(
      `Insufficient Firebase Storage permission for artworks/${userId}/... ` +
        'Sign out and sign in again, then update Firebase Storage rules to allow authenticated users to write in their own folder.',
    );
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error('Upload failed. Please check Firebase Storage configuration and try again.');
}
