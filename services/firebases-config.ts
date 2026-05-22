import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDlgQC2upJhDy_H0IWMcTkculHuA8xtf7Q',
  authDomain: 'fondryandme-853f4.firebaseapp.com',
  projectId: 'fondryandme-853f4',
  storageBucket: 'fondryandme-853f4.firebasestorage.app',
  messagingSenderId: '572408026808',
  appId: '1:572408026808:web:84ffa85d2927e1d21d864d',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
