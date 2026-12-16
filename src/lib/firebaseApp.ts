// Firebase App + Auth only. Firestore lives in ./firebase and is loaded lazily
// by screens/data layer, keeping the initial bundle smaller.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
