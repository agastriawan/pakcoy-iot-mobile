import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getDatabase,
  ref,
  onValue,
  update,
  set,
  runTransaction,
  query,
  limitToLast,
  type Database,
} from 'firebase/database';
import type {
  DeviceConfig,
  DeviceSnapshot,
  HistoryEntry,
  ManualLogEntry,
} from '../types/device';
import { INITIAL_DEMO_SNAPSHOT } from './demoData';

const DEVICE_ID = import.meta.env.VITE_DEVICE_ID || 'pakcoy01';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      !String(firebaseConfig.apiKey).startsWith('REPLACE_') &&
      firebaseConfig.databaseURL &&
      !String(firebaseConfig.databaseURL).includes('REPLACE')
  );
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Database | null = null;

function ensureFirebase() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase credentials are not configured in .env');
  }
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getDatabase(app);
  }
  return { auth: auth!, db: db! };
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured()) {
    cb(null);
    return () => {};
  }
  const { auth: fbAuth } = ensureFirebase();
  return onAuthStateChanged(fbAuth, cb);
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const { auth: fbAuth } = ensureFirebase();
  const cred = await signInWithEmailAndPassword(fbAuth, email, password);
  return cred.user;
}

export async function logoutFirebase(): Promise<void> {
  if (!isFirebaseConfigured() || !auth) return;
  await signOut(auth);
}

export function subscribeDevice(
  onSnapshot: (snap: DeviceSnapshot) => void,
  onError: (err: Error) => void
): () => void {
  const { db: fbDb } = ensureFirebase();
  const base = `/devices/${DEVICE_ID}`;

  let current: DeviceSnapshot = structuredClone(INITIAL_DEMO_SNAPSHOT);

  const unsubLive = onValue(
    ref(fbDb, `${base}/live`),
    (s) => {
      if (s.exists()) {
        current = { ...current, live: { ...current.live, ...s.val() } };
        onSnapshot(current);
      }
    },
    (err) => onError(err)
  );

  const unsubConfig = onValue(
    ref(fbDb, `${base}/config`),
    (s) => {
      if (s.exists()) {
        current = { ...current, config: { ...current.config, ...s.val() } };
        onSnapshot(current);
      }
    },
    (err) => onError(err)
  );

  const unsubCommand = onValue(
    ref(fbDb, `${base}/command`),
    (s) => {
      if (s.exists()) {
        current = { ...current, command: { ...current.command, ...s.val() } };
        onSnapshot(current);
      }
    },
    (err) => onError(err)
  );

  const unsubTotals = onValue(
    ref(fbDb, `${base}/totals`),
    (s) => {
      if (s.exists()) {
        current = { ...current, totals: { ...current.totals, ...s.val() } };
        onSnapshot(current);
      }
    },
    (err) => onError(err)
  );

  const unsubHistory = onValue(
    query(ref(fbDb, `${base}/history`), limitToLast(288)),
    (s) => {
      const val = s.val() as Record<string, Partial<HistoryEntry>> | null;
      const list: HistoryEntry[] = val
        ? Object.entries(val)
            .map(([k, v]) => ({
              ts: Number(v.ts || k),
              soil_auto: v.soil_auto ?? null,
              soil_manual: v.soil_manual ?? null,
              temp: v.temp ?? null,
              hum: v.hum ?? null,
              tank_ok: Boolean(v.tank_ok ?? true),
              prediction: Number(v.prediction ?? 0),
              pump_on: Boolean(v.pump_on ?? false),
              volume_ml: Number(v.volume_ml ?? 0),
              source: v.source,
              note: v.note,
            }))
            .filter((x) => !Number.isNaN(x.ts))
            .sort((a, b) => a.ts - b.ts)
        : [];
      current = { ...current, history: list };
      onSnapshot(current);
    },
    (err) => onError(err)
  );

  const unsubManual = onValue(
    query(ref(fbDb, `${base}/manual_log`), limitToLast(100)),
    (s) => {
      const val = s.val() as Record<string, Partial<ManualLogEntry>> | null;
      const list: ManualLogEntry[] = val
        ? Object.entries(val)
            .map(([k, v]) => ({
              ts: Number(k),
              volume_ml: Number(v.volume_ml ?? 0),
              note: String(v.note ?? ''),
              by: String(v.by ?? 'team'),
            }))
            .filter((x) => !Number.isNaN(x.ts))
            .sort((a, b) => b.ts - a.ts)
        : [];
      current = { ...current, manualLogs: list };
      onSnapshot(current);
    },
    (err) => onError(err)
  );

  return () => {
    unsubLive();
    unsubConfig();
    unsubCommand();
    unsubTotals();
    unsubHistory();
    unsubManual();
  };
}

export async function updateDeviceConfig(patch: Partial<DeviceConfig>): Promise<void> {
  const { db: fbDb } = ensureFirebase();
  await update(ref(fbDb, `/devices/${DEVICE_ID}/config`), patch);
}

export async function sendWaterNowCommand(): Promise<void> {
  const { db: fbDb } = ensureFirebase();
  await update(ref(fbDb, `/devices/${DEVICE_ID}/command`), {
    water_now: true,
    requested_at: Math.floor(Date.now() / 1000),
  });
}

export async function addManualWateringLog(
  volumeMl: number,
  note: string,
  by: string
): Promise<void> {
  const { db: fbDb } = ensureFirebase();
  const ts = Math.floor(Date.now() / 1000);
  await set(ref(fbDb, `/devices/${DEVICE_ID}/manual_log/${ts}`), {
    volume_ml: volumeMl,
    note: note.trim() || 'Manual pot watering',
    by,
  });
  await runTransaction(
    ref(fbDb, `/devices/${DEVICE_ID}/totals/manual_ml_total`),
    (cur) => Number(cur || 0) + volumeMl
  );
}
