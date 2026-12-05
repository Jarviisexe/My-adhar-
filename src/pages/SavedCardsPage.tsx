import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { listCards, deleteCard, type SavedCard } from "@/lib/cardsStore";
import { saveFormData } from "@/lib/formStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Search,
  Pencil,
  Download,
  Trash2,
  LogIn,
  Loader2,
} from "lucide-react";

export default function SavedCardsPage() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, configured, signInWithGoogle } = useAuth();
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!user) {
      setCards([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await listCards(user.uid);
        if (!cancelled) setCards(list);
      } catch (e: any) {
        if (!cancelled) {
          setError(
            e?.message?.includes("index")
              ? "Firestore index chahiye — Console error link se Create Index dabao, 1–2 min wait."
              : e?.message || "List load fail",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return cards;
    return cards.filter(
      (c) =>
        c.fullName?.toLowerCase().includes(s) ||
        c.hindiName?.toLowerCase().includes(s) ||
        c.idNumber?.includes(s) ||
        c.address?.toLowerCase().includes(s),
    );
  }, [cards, q]);

  function openEdit(card: SavedCard) {
    saveFormData({
      fullName: card.fullName,
      hindiName: card.hindiName,
      fatherName: card.fatherName,
      gender: card.gender,
      dateOfBirth: card.dateOfBirth,
      address: card.address,
      hindiAddress: card.hindiAddress,
      language: card.language,
      idNumber: card.idNumber,
      photoDataUrl: card.photoDataUrl,
    });
    sessionStorage.setItem("editingCardId", card.id);
    sessionStorage.setItem("editingEditCount", String(card.editCount ?? 0));
    setLocation("/form");
  }

  function openDownload(card: SavedCard) {
    saveFormData({
      fullName: card.fullName,
      hindiName: card.hindiName,
      fatherName: card.fatherName,
      gender: card.gender,
      dateOfBirth: card.dateOfBirth,
      address: card.address,
      hindiAddress: card.hindiAddress,
      language: card.language,
      idNumber: card.idNumber,
      photoDataUrl: card.photoDataUrl,
    });
    sessionStorage.setItem("printPaid", "1");
    sessionStorage.removeItem("editingCardId");
    setLocation("/document");
  }

  async function onDelete(card: SavedCard) {
    if (!confirm(`Delete "${card.fullName}"?`)) return;
    try {
      await deleteCard(card.id);
      setCards((prev) => prev.filter((c) => c.id !== card.id));
    } catch (e: any) {
      alert(e?.message || "Delete failed");
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 max-w-md mx-auto">
        <Button variant="ghost" className="text-white mb-4" onClick={() => setLocation("/")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <p className="text-sm text-zinc-300">
          Firebase config abhi paste nahi hua.{" "}
          <code className="text-orange-300">src/lib/firebaseConfig.ts</code> mein
          apni keys daalo, phir GitHub pe push karo.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 max-w-md mx-auto flex flex-col">
        <Button variant="ghost" className="text-white mb-8 self-start" onClick={() => setLocation("/")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
          <p className="text-zinc-300 text-sm">Saved cards dekhne ke liye Google se login karo.</p>
          <Button
            onClick={() => signInWithGoogle().catch((e) => alert(e.message))}
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            <LogIn className="w-4 h-4 mr-2" /> Sign in with Google
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" className="text-white px-2" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <span className="text-sm text-zinc-400 truncate max-w-[140px]">
            {user.email}
          </span>
        </div>

        <h1 className="text-xl font-bold mb-1">My Cards</h1>
        <p className="text-xs text-zinc-500 mb-4">
          {cards.length} saved · search / edit / download
        </p>

        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name / number / address"
            className="pl-9 bg-slate-900 border-slate-700 text-white"
          />
        </div>

        {error && (
          <div className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-zinc-500 text-sm py-12">
            {cards.length === 0
              ? "Abhi koi card save nahi. Form se naya banao — login hone pe auto-save hoga."
              : "Search se kuch nahi mila."}
          </p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((c) => (
              <li
                key={c.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex gap-3"
              >
                {c.photoDataUrl ? (
                  <img
                    src={c.photoDataUrl}
                    alt=""
                    className="w-14 h-16 object-cover rounded-md bg-slate-800 flex-shrink-0"
                  />
                ) : (
                  <div className="w-14 h-16 rounded-md bg-slate-800 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{c.fullName}</div>
                  <div className="text-xs text-zinc-500 truncate">
                    {c.idNumber} · edits: {c.editCount ?? 0}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs border-slate-600"
                      onClick={() => openEdit(c)}
                    >
                      <Pencil className="w-3 h-3 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs bg-orange-500 hover:bg-orange-600"
                      onClick={() => openDownload(c)}
                    >
                      <Download className="w-3 h-3 mr-1" /> Open
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs text-red-400"
                      onClick={() => onDelete(c)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
