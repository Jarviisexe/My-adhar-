/**
 * Firebase web config — GitHub pe yeh file upload karo:
 * path: src/lib/firebaseConfig.ts
 */
export const firebaseConfig = {
  apiKey: "AIzaSyAKk68ybXZt17GWVzbiNc6sPbf0DmNDpTQ",
  authDomain: "aadhaar-save.firebaseapp.com",
  projectId: "aadhaar-save",
  storageBucket: "aadhaar-save.firebasestorage.app",
  messagingSenderId: "182052090785",
  appId: "1:182052090785:web:86d4ac2df03e75ddfb91e0",
};

/** true when real config is present */
export function isFirebaseConfigured(): boolean {
  return (
    !!firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.includes("PASTE_") &&
    !!firebaseConfig.projectId &&
    !String(firebaseConfig.projectId).includes("PASTE_")
  );
}
