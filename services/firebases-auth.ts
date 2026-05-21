import { FirebaseError } from 'firebase/app';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FirebaseAuth from 'firebase/auth';
import type { User } from 'firebase/auth';

import app from './firebases-config';

type ReactNativePersistenceFactory = (storage: typeof AsyncStorage) => unknown;

export type AuthUser = User;

const getReactNativePersistence = (
  FirebaseAuth as typeof FirebaseAuth & {
    getReactNativePersistence?: ReactNativePersistenceFactory;
  }
).getReactNativePersistence;

function initializeFirebaseAuth(): FirebaseAuth.Auth {
  try {
    if (!getReactNativePersistence) {
      return FirebaseAuth.getAuth(app);
    }

    return FirebaseAuth.initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    } as Parameters<typeof FirebaseAuth.initializeAuth>[1]);
  } catch {
    return FirebaseAuth.getAuth(app);
  }
}

const firebaseAuth = initializeFirebaseAuth();

export async function signInWithEmail(email: string, password: string) {
  return FirebaseAuth.signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
}

export async function registerWithEmail({
  displayName,
  email,
  password,
}: {
  displayName: string;
  email: string;
  password: string;
}) {
  const credential = await FirebaseAuth.createUserWithEmailAndPassword(
    firebaseAuth,
    email.trim(),
    password,
  );

  await FirebaseAuth.updateProfile(credential.user, {
    displayName: displayName.trim(),
  });

  return credential;
}

export function observeAuthState(onChange: (user: User | null) => void) {
  return FirebaseAuth.onAuthStateChanged(firebaseAuth, onChange);
}

export async function getAuthUser(): Promise<User> {
  const user = firebaseAuth.currentUser;
  if (user) {
    return user;
  }
  throw new Error('No authenticated user');
}

export async function signOut(): Promise<void> {
  await FirebaseAuth.signOut(firebaseAuth);
}

export function getAuthErrorMessage(error: unknown): string {
  const firebaseError = error as Partial<FirebaseError>;

  switch (firebaseError.code) {
    case 'auth/email-already-in-use':
      return 'This email is already linked to a LocalStreetArt account.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email or password is incorrect.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return 'Authentication failed. Please try again.';
  }
}

export default firebaseAuth;
