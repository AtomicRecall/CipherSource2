import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { readFileSync } from "fs";

function db() {
  let raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw && process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    try {
      raw = readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf8");
    } catch (err) {
      console.warn("firebase-db: failed to read service account file:", err);
      return null;
    }
  }
  if (!raw) return null;
  if (getApps().length === 0) {
    initializeApp({
      credential: cert(JSON.parse(raw)),
      databaseURL:
        process.env.FIREBASE_DATABASE_URL ||
        "https://faceithltv-b9b0f-default-rtdb.firebaseio.com/",
    });
  }
  return getDatabase();
}

async function withTimeout<T>(promise: Promise<T>): Promise<T | null> {
  return Promise.race([promise, new Promise<T | null>((resolve) => setTimeout(() => resolve(null), 5000))]);
}

export async function readRaw(path: string): Promise<any | null> {
  try {
    const database = db();
    if (!database) return null;
    const ref = database.ref(path);
    const snap = await Promise.race([
      ref.once("value"),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 15000)),
    ]);
    if (!snap) return null;
    return snap.val();
  } catch (err) {
    console.warn("firebase-db: readRaw failed:", err);
    return null;
  }
}

export async function readData(path: string): Promise<any | null> {
  try {
    const database = db();
    if (!database) return null;
    const ref = database.ref(path);
    const snap = await withTimeout(ref.once("value"));
    if (!snap) return null;
    const val = snap.val();
    if (val === null || val === undefined) return null;
    return JSON.parse(val.json);
  } catch (err) {
    console.warn("firebase-db: readData failed:", err);
    return null;
  }
}

export async function writeData(path: string, data: any): Promise<void> {
  try {
    const database = db();
    if (!database) return;
    const ref = database.ref(path);
    await withTimeout(ref.set({ json: JSON.stringify(data), updatedAt: Date.now() }));
  } catch (err) {
    console.warn("firebase-db: writeData failed:", err);
  }
}

export async function removeData(path: string): Promise<void> {
  try {
    const database = db();
    if (!database) return;
    const ref = database.ref(path);
    await withTimeout(ref.remove());
  } catch (err) {
    console.warn("firebase-db: removeData failed:", err);
  }
}

export function isValidId(id: any): id is string {
  return typeof id === "string" && /^[A-Za-z0-9_-]+$/.test(id);
}
