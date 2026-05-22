import type { Timestamp } from 'firebase/firestore';

export type ArtworkLocation = {
  latitude: number;
  longitude: number;
  city?: string;
};

export type Artwork = {
  id: string;
  imageUrl: string;
  username: string;
  createdAt: Timestamp | Date;
  userId: string;
  likes: number;
  likedBy: string[];
  views?: number;
  location: ArtworkLocation;
};

export type ArtworkFormValues = {
  imageUri: string;
};

export type ArtworkFormErrors = Partial<Record<keyof ArtworkFormValues | 'location', string>>;

export type ArtworkDraft = {
  imageUri: string;
  location: ArtworkLocation;
};
