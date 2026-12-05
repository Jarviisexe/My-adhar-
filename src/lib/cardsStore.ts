import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import type { FormData } from "./formStore";

export interface SavedCard extends FormData {
  id: string;
  userId: string;
  vid?: string;
  editCount: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

const COL = "cards";

function requireDb() {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase not configured");
  return db;
}

export async function listCards(userId: string): Promise<SavedCard[]> {
  const db = requireDb();
  // only where() — no composite index needed; sort in memory
  const q = query(collection(db, COL), where("userId", "==", userId));
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedCard, "id">) }));
  list.sort((a, b) => {
    const ta = (a.updatedAt as any)?.toMillis?.() ?? 0;
    const tb = (b.updatedAt as any)?.toMillis?.() ?? 0;
    return tb - ta;
  });
  return list;
}

export async function createCard(
  userId: string,
  data: FormData,
  vid?: string,
): Promise<string> {
  const db = requireDb();
  const ref = await addDoc(collection(db, COL), {
    userId,
    fullName: data.fullName,
    hindiName: data.hindiName || "",
    fatherName: data.fatherName || "",
    gender: data.gender,
    dateOfBirth: data.dateOfBirth,
    address: data.address,
    hindiAddress: data.hindiAddress || "",
    language: data.language || "",
    idNumber: data.idNumber,
    photoDataUrl: data.photoDataUrl || null,
    vid: vid || "",
    editCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCard(
  cardId: string,
  data: FormData,
  previousEditCount: number,
  vid?: string,
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, COL, cardId), {
    fullName: data.fullName,
    hindiName: data.hindiName || "",
    fatherName: data.fatherName || "",
    gender: data.gender,
    dateOfBirth: data.dateOfBirth,
    address: data.address,
    hindiAddress: data.hindiAddress || "",
    language: data.language || "",
    idNumber: data.idNumber,
    photoDataUrl: data.photoDataUrl || null,
    ...(vid !== undefined ? { vid } : {}),
    editCount: previousEditCount + 1,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCard(cardId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, COL, cardId));
}
