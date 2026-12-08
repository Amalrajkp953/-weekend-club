import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { allowedAdminEmails, auth, db, isFirebaseConfigured } from '../services/firebase';
import { DEMO_SEED } from '../data/demoSeed';
import {
  computeFootballStats,
  computePlayerProfiles,
  computeRunningStats,
  sortByDateDesc,
} from '../utils/calculations';

const DEMO_STORAGE_KEY = 'weekend_club_demo_db_v1';
const DEMO_ADMIN_SESSION_KEY = 'weekend_club_demo_admin';

const ClubContext = createContext(null);

function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.players)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return DEMO_SEED;
}

function generateLocalId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function ClubProvider({ children }) {
  const [data, setData] = useState(() =>
    isFirebaseConfigured
      ? {
          players: [],
          matches: [],
          runningActivities: [],
          playerOfTheWeek: [],
          matchOfTheWeek: [],
          gallery: [],
        }
      : loadDemoState()
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [user, setUser] = useState(null);
  const [demoAdminActive, setDemoAdminActive] = useState(() => {
    try {
      return sessionStorage.getItem(DEMO_ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [selectedRunWeek, setSelectedRunWeek] = useState(null);
  const [firebaseError, setFirebaseError] = useState(null);

  // Persist demo state automatically when in Demo Mode
  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('Could not persist demo state to localStorage:', err);
    }
  }, [data]);

  // Subscribe to Firebase Auth & Firestore collections when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !auth) return;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });

    const collections = [
      'players',
      'matches',
      'runningActivities',
      'playerOfTheWeek',
      'matchOfTheWeek',
      'gallery',
    ];
    let loadedCount = 0;

    const unsubscribers = collections.map((colName) =>
      onSnapshot(
        collection(db, colName),
        (snapshot) => {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setData((prev) => ({ ...prev, [colName]: items }));
          loadedCount += 1;
          if (loadedCount >= collections.length) {
            setLoading(false);
          }
          setFirebaseError(null);
        },
        (error) => {
          console.error(`Firestore error on ${colName}:`, error);
          setFirebaseError(error.message);
          setLoading(false);
        }
      )
    );

    return () => {
      unsubAuth();
      unsubscribers.forEach((unsub) => unsub());
    };
  }, []);

  const isAdmin = useMemo(() => {
    if (!isFirebaseConfigured) {
      return demoAdminActive;
    }
    if (!user) return false;
    if (allowedAdminEmails.length === 0) return true;
    return allowedAdminEmails.includes((user.email || '').toLowerCase());
  }, [user, demoAdminActive]);

  // Derived calculations (never cached/stale — always computed from raw records)
  const runningStats = useMemo(
    () => computeRunningStats(data.players, data.runningActivities, selectedRunWeek),
    [data.players, data.runningActivities, selectedRunWeek]
  );

  const footballStats = useMemo(
    () => computeFootballStats(data.players, data.matches),
    [data.players, data.matches]
  );

  const playerProfiles = useMemo(
    () =>
      computePlayerProfiles({
        players: data.players,
        matches: data.matches,
        runningActivities: data.runningActivities,
        playerOfTheWeek: data.playerOfTheWeek,
        matchOfTheWeek: data.matchOfTheWeek,
      }),
    [data]
  );

  const sortedPotw = useMemo(
    () =>
      [...data.playerOfTheWeek].sort((a, b) =>
        (b.weekDate || '').localeCompare(a.weekDate || '')
      ),
    [data.playerOfTheWeek]
  );

  const sortedMotw = useMemo(
    () =>
      [...data.matchOfTheWeek].sort((a, b) =>
        (b.weekDate || '').localeCompare(a.weekDate || '')
      ),
    [data.matchOfTheWeek]
  );

  const sortedGallery = useMemo(() => sortByDateDesc(data.gallery), [data.gallery]);

  // Auth actions
  async function loginAdmin(email, password) {
    if (!isFirebaseConfigured) {
      setDemoAdminActive(true);
      sessionStorage.setItem(DEMO_ADMIN_SESSION_KEY, 'true');
      return { ok: true };
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (
      allowedAdminEmails.length > 0 &&
      !allowedAdminEmails.includes((cred.user.email || '').toLowerCase())
    ) {
      await signOut(auth);
      throw new Error('This account is not listed in VITE_ADMIN_EMAILS.');
    }
    return { ok: true, user: cred.user };
  }

  async function logoutAdmin() {
    if (!isFirebaseConfigured) {
      setDemoAdminActive(false);
      sessionStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
      return;
    }
    await signOut(auth);
  }

  // Generic CRUD helpers for both Firestore and local Demo Mode
  async function createRecord(colName, payload, prefix = 'rec') {
    const record = { ...payload, createdAt: payload.createdAt || Date.now() };
    if (isFirebaseConfigured && db) {
      const ref = await addDoc(collection(db, colName), record);
      return { id: ref.id, ...record };
    }
    const localRecord = { id: generateLocalId(prefix), ...record };
    setData((prev) => ({
      ...prev,
      [colName]: [localRecord, ...prev[colName]],
    }));
    return localRecord;
  }

  async function updateRecord(colName, id, updates) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, colName, id), { ...updates, updatedAt: Date.now() });
      return;
    }
    setData((prev) => ({
      ...prev,
      [colName]: prev[colName].map((item) =>
        item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
      ),
    }));
  }

  async function deleteRecord(colName, id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, colName, id));
      return;
    }
    setData((prev) => ({
      ...prev,
      [colName]: prev[colName].filter((item) => item.id !== id),
    }));
  }

  // Seed Firestore or Reset Demo Data
  async function seedStarterClub() {
    if (!isFirebaseConfigured || !db) {
      setData(DEMO_SEED);
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(DEMO_SEED));
      return;
    }
    const existingPlayers = await getDocs(collection(db, 'players'));
    if (!existingPlayers.empty) {
      throw new Error('Firestore already has players. Clear them first if you want to re-seed.');
    }
    const batch = writeBatch(db);
    for (const p of DEMO_SEED.players) {
      batch.set(doc(db, 'players', p.id), { ...p, createdAt: Date.now() });
    }
    for (const m of DEMO_SEED.matches) {
      batch.set(doc(db, 'matches', m.id), m);
    }
    for (const r of DEMO_SEED.runningActivities) {
      batch.set(doc(db, 'runningActivities', r.id), r);
    }
    for (const potw of DEMO_SEED.playerOfTheWeek) {
      batch.set(doc(db, 'playerOfTheWeek', potw.id), potw);
    }
    for (const motw of DEMO_SEED.matchOfTheWeek) {
      batch.set(doc(db, 'matchOfTheWeek', motw.id), motw);
    }
    for (const g of DEMO_SEED.gallery) {
      batch.set(doc(db, 'gallery', g.id), g);
    }
    await batch.commit();
  }

  // Ensure current Firebase Auth UID is registered if needed helper info
  async function registerAdminNote() {
    if (isFirebaseConfigured && db && user) {
      // Note: admins collection is read-only from client per firestore.rules;
      // this helper simply exposes UID for Firebase Console setup.
      return user.uid;
    }
    return null;
  }

  // Convenience collection wrappers
  const actions = {
    addPlayer: (p) => createRecord('players', p, 'p'),
    updatePlayer: (id, p) => updateRecord('players', id, p),
    deletePlayer: (id) => deleteRecord('players', id),

    addMatch: (m) => createRecord('matches', m, 'm'),
    updateMatch: (id, m) => updateRecord('matches', id, m),
    deleteMatch: (id) => deleteRecord('matches', id),

    addRun: (r) => createRecord('runningActivities', r, 'r'),
    updateRun: (id, r) => updateRecord('runningActivities', id, r),
    deleteRun: (id) => deleteRecord('runningActivities', id),

    addPotw: (a) => createRecord('playerOfTheWeek', a, 'potw'),
    updatePotw: (id, a) => updateRecord('playerOfTheWeek', id, a),
    deletePotw: (id) => deleteRecord('playerOfTheWeek', id),

    addMotw: (m) => createRecord('matchOfTheWeek', m, 'motw'),
    updateMotw: (id, m) => updateRecord('matchOfTheWeek', id, m),
    deleteMotw: (id) => deleteRecord('matchOfTheWeek', id),

    addGalleryPhoto: (g) => createRecord('gallery', g, 'g'),
    updateGalleryPhoto: (id, g) => updateRecord('gallery', id, g),
    deleteGalleryPhoto: (id) => deleteRecord('gallery', id),

    seedStarterClub,
    setDocDirect: async (colName, id, payload) => {
      if (isFirebaseConfigured && db) {
        await setDoc(doc(db, colName, id), payload);
      }
    },
    registerAdminNote,
  };

  const value = {
    isFirebaseConfigured,
    loading,
    authLoading,
    firebaseError,
    user,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    players: data.players,
    matches: footballStats.sortedMatches,
    runningActivities: runningStats.sortedActivities,
    playerOfTheWeek: sortedPotw,
    matchOfTheWeek: sortedMotw,
    gallery: sortedGallery,
    runningStats,
    footballStats,
    playerProfiles,
    selectedRunWeek,
    setSelectedRunWeek,
    actions,
  };

  return <ClubContext.Provider value={value}>{children}</ClubContext.Provider>;
}

export function useClub() {
  const ctx = useContext(ClubContext);
  if (!ctx) throw new Error('useClub must be used inside ClubProvider');
  return ctx;
}

