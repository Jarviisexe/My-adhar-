import { useState, useRef, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { saveFormData, getFormData } from "@/lib/formStore";
import { createCard, updateCard, listCards, type SavedCard } from "@/lib/cardsStore";
import { translate, INDIAN_LANGUAGES } from "@/lib/translate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Upload,
  User,
  FileText,
  Languages,
  ArrowLeft,
  Loader2,
  ShieldAlert,
} from "lucide-react";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function getMaxDayForMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

function generateRandomDobFromAge(age: number): { dd: string; mm: string; yyyy: string } {
  const currentYear = new Date().getFullYear();
  const birthYear = currentYear - age;
  const randomMonth = Math.floor(Math.random() * 12) + 1;
  const maxDay = getMaxDayForMonth(randomMonth, birthYear);
  const randomDay = Math.floor(Math.random() * maxDay) + 1;
  return {
    dd: String(randomDay).padStart(2, "0"),
    mm: String(randomMonth).padStart(2, "0"),
    yyyy: String(birthYear),
  };
}

function DobInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const parsed = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const [dd, setDd] = useState(parsed ? parsed[3] : "");
  const [mm, setMm] = useState(parsed ? parsed[2] : "");
  const [yyyy, setYyyy] = useState(parsed ? parsed[1] : "");
  const [ageInput, setAgeInput] = useState("");

  // Sync local state when external value changes (e.g. form prefilled from sessionStorage)
  useEffect(() => {
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      setYyyy(m[1]);
      setMm(m[2]);
      setDd(m[3]);
    } else if (!value) {
      setYyyy("");
      setMm("");
      setDd("");
    }
  }, [value]);

  const push = (d: string, mo: string, y: string) => {
    if (d && mo && y) onChange(`${y}-${mo}-${d}`);
    else if (value) onChange("");
  };
  const onDd = (v: string) => { setDd(v); push(v, mm, yyyy); };
  const onMm = (v: string) => { setMm(v); push(dd, v, yyyy); };
  const onYy = (v: string) => { setYyyy(v); push(dd, mm, v); };

  const applyAge = (age: number) => {
    const { dd: newDd, mm: newMm, yyyy: newYyyy } = generateRandomDobFromAge(age);
    setDd(newDd);
    setMm(newMm);
    setYyyy(newYyyy);
    onChange(`${newYyyy}-${newMm}-${newDd}`);
  };

  const handleAgeChange = (v: string) => {
    setAgeInput(v);
    const age = parseInt(v, 10);
    if (!isNaN(age) && age > 0 && age <= 120) {
      applyAge(age);
    }
  };

  const handleAgeRefresh = () => {
    const age = parseInt(ageInput, 10);
    if (!isNaN(age) && age > 0 && age <= 120) {
      applyAge(age);
    }
  };

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => String(thisYear - i));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));

  const baseCls =
    "h-10 w-full rounded-md border border-zinc-600 bg-zinc-800 text-zinc-100 px-2 text-sm focus:border-orange-500 focus:outline-none";

  return (
    <div className="space-y-2" data-testid="input-dateOfBirth">
      <div>
        <Label className="text-xs text-zinc-400 mb-1 block">Auto-fill Date of Birth from Age</Label>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={120}
            placeholder="Enter age (e.g. 32)"
            value={ageInput}
            onChange={(e) => handleAgeChange(e.target.value)}
            className="h-10 flex-1 rounded-md border border-orange-500/40 bg-orange-500/10 text-orange-200 placeholder:text-orange-300/40 px-3 text-sm focus:border-orange-500 focus:outline-none font-medium"
          />
          {ageInput !== "" && (
            <button
              type="button"
              onClick={handleAgeRefresh}
              title="Generate a new random date & month for the same age"
              className="h-10 px-3 rounded-md border border-orange-500/40 bg-orange-500/20 text-orange-300 text-xs hover:bg-orange-500/30 transition-colors whitespace-nowrap font-medium"
            >
              ðŸ”„ New Date
            </button>
          )}
        </div>
        <p className="text-xs text-zinc-500 mt-1">
          Enter age â€” Date of Birth will be set automatically (random date &amp; month, correct year)
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <select className={baseCls} value={dd} onChange={(e) => onDd(e.target.value)}>
          <option value="">Date</option>
          {days.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className={baseCls} value={mm} onChange={(e) => onMm(e.target.value)}>
          <option value="">Month</option>
          {MONTHS.map((label, i) => (
            <option key={label} value={String(i + 1).padStart(2, "0")}>{label}</option>
          ))}
        </select>
        <select className={baseCls} value={yyyy} onChange={(e) => onYy(e.target.value)}>
          <option value="">Year</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    </div>
  );
}

const formSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  hindiName: z.string().optional(),
  fatherName: z.string().min(2, "Father's name must be at least 2 characters"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "Please select gender",
  }),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  hindiAddress: z.string().optional(),
  language: z.string().default("hi"),
  idNumber: z
    .string()
    .length(12, "ID number must be exactly 12 digits")
    .regex(/^\d{12}$/, "ID number must contain only digits"),
});

type FormValues = z.infer<typeof formSchema>;

export default function FormPage() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, configured } = useAuth();

  // Bina login form nahi â€” look same, sirf access band
  useEffect(() => {
    if (!configured || authLoading) return;
    if (!user) setLocation("/");
  }, [user, authLoading, configured, setLocation]);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>("");
  const [translating, setTranslating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [suggestions, setSuggestions] = useState<SavedCard[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hydratedRef = useRef(false);
  // Skip the first auto-translate after loading saved data
  const skipTranslateOnceRef = useRef(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      hindiName: "",
      fatherName: "",
      gender: undefined,
      dateOfBirth: "",
      address: "",
      hindiAddress: "",
      language: "hi",
      idNumber: "",
    },
  });

  // Prefill form from sessionStorage so Back / Edit keeps all details
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const saved = getFormData();
    if (!saved) return;
    setIsEditing(true);
    skipTranslateOnceRef.current = true;
    form.reset({
      fullName: saved.fullName || "",
      hindiName: saved.hindiName || "",
      fatherName: saved.fatherName || "",
      gender: saved.gender,
      dateOfBirth: saved.dateOfBirth || "",
      address: saved.address || "",
      hindiAddress: saved.hindiAddress || "",
      language: saved.language || "hi",
      idNumber: saved.idNumber || "",
    });
    if (saved.photoDataUrl) {
      setPhotoDataUrl(saved.photoDataUrl);
    }
  }, [form]);

  const fullName = form.watch("fullName");
  const address = form.watch("address");
  const language = form.watch("language");
  const idNumberWatch = form.watch("idNumber");

  // 4+ digits OR full paste â†’ search saved cards (partial + exact)
  useEffect(() => {
    if (!user || !configured) {
      setSuggestions([]);
      return;
    }
    const q = (idNumberWatch || "").replace(/\D/g, "");
    if (q.length < 4) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    let cancelled = false;
    // shorter delay so paste-all still feels instant
    const tmr = setTimeout(async () => {
      setSearching(true);
      try {
        const all = await listCards(user.uid);
        if (cancelled) return;
        const matched = all.filter((c) => {
          const digits = (c.idNumber || "").replace(/\D/g, "");
          if (!digits) return false;
          // full 12 pasted â†’ exact or contains; partial â†’ startsWith / includes
          if (q.length >= 12) return digits === q.slice(0, 12) || digits.includes(q.slice(0, 12));
          return digits.includes(q) || digits.startsWith(q);
        });
        setSuggestions(matched.slice(0, 8));
        setShowSuggestions(matched.length > 0);
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(tmr);
    };
  }, [idNumberWatch, user, configured]);

  function applySavedCard(card: SavedCard) {
    skipTranslateOnceRef.current = true;
    setIsEditing(true);
    form.reset({
      fullName: card.fullName || "",
      hindiName: card.hindiName || "",
      fatherName: card.fatherName || "",
      gender: card.gender,
      dateOfBirth: card.dateOfBirth || "",
      address: card.address || "",
      hindiAddress: card.hindiAddress || "",
      language: card.language || "hi",
      idNumber: (card.idNumber || "").replace(/\D/g, "").slice(0, 12),
    });
    setPhotoDataUrl(card.photoDataUrl || null);
    setPhotoError("");
    sessionStorage.setItem("editingCardId", card.id);
    sessionStorage.setItem("editingEditCount", String(card.editCount ?? 0));
    setShowSuggestions(false);
    setSuggestions([]);
  }

  useEffect(() => {
    // After loading saved form, skip one translate cycle so Hindi fields stay intact
    if (skipTranslateOnceRef.current) {
      skipTranslateOnceRef.current = false;
      return;
    }
    const handle = setTimeout(async () => {
      if (!fullName?.trim() && !address?.trim()) return;
      setTranslating(true);
      try {
        const [tName, tAddr] = await Promise.all([
          fullName?.trim() ? translate(fullName, language) : Promise.resolve(""),
          address?.trim() ? translate(address, language) : Promise.resolve(""),
        ]);
        if (tName) form.setValue("hindiName", tName, { shouldDirty: false });
        if (tAddr) form.setValue("hindiAddress", tAddr, { shouldDirty: false });
      } finally {
        setTranslating(false);
      }
    }, 600);
    return () => clearTimeout(handle);
  }, [fullName, address, language]);

  const handlePhotoFile = useCallback((file: File) => {
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please upload a valid image file (JPG, PNG, etc.)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image size must be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoDataUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePhotoFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePhotoFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const onSubmit = async (values: FormValues) => {
    if (!photoDataUrl) {
      setPhotoError("Please upload a photo");
      return;
    }
    setSubmitting(true);
    try {
      const payload = { ...values, photoDataUrl: photoDataUrl! };
      saveFormData(payload);
      sessionStorage.setItem("printPaid", "1");

      // Cloud save if logged in
      try {
        const editingId = sessionStorage.getItem("editingCardId");
        const editCount = Number(sessionStorage.getItem("editingEditCount") || "0");
        // useAuth is hook â€” read from window bridge set below is wrong.
        // We'll call via a module-level path: save happens in async IIFE with getFirebaseAuth user
        const { getFirebaseAuth } = await import("@/lib/firebase");
        const auth = getFirebaseAuth();
        const uid = auth?.currentUser?.uid;
        if (uid) {
          if (editingId) {
            await updateCard(editingId, payload, editCount);
            sessionStorage.removeItem("editingCardId");
            sessionStorage.removeItem("editingEditCount");
          } else {
            await createCard(uid, payload);
          }
        }
      } catch (e) {
        console.warn("Cloud save skipped/failed", e);
      }

      setLocation("/document");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "border-zinc-600 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-orange-500 focus-visible:ring-orange-500/30";
  const labelCls = "text-zinc-200 font-medium";
  const hintCls = "text-xs text-zinc-500 mt-1";

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 text-zinc-300 border-zinc-600 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Button>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl mb-4 shadow-lg shadow-orange-500/20">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            {isEditing ? "Edit Aadhaar Details" : "Aadhaar Detail Form"}
          </h1>
          <p className="text-zinc-400 mt-2">
            {isEditing
              ? "Update details and generate again instantly"
              : "Fill in your details to generate your Aadhaar print"}
          </p>
        </div>

        <div className="neon-snake-border">
          <div className="neon-snake-inner">
        <Card className="shadow-2xl border-0 bg-transparent backdrop-blur-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-zinc-100 flex items-center gap-2">
              <User className="w-5 h-5 text-orange-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                <FormField
                  control={form.control}
                  name="idNumber"
                  render={({ field }) => (
                    <FormItem className="relative">
                      <FormLabel className={labelCls}>
                        12-Digit Aadhaar Number <span className="text-red-400">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-idNumber"
                          placeholder="Enter Aadhaar number first â€” type or paste"
                          maxLength={12}
                          className={`${inputCls} font-mono tracking-widest text-lg`}
                          autoComplete="off"
                          {...field}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 12);
                            field.onChange(val);
                          }}
                          onPaste={(e) => {
                            e.preventDefault();
                            const text = e.clipboardData.getData("text") || "";
                            const val = text.replace(/\D/g, "").slice(0, 12);
                            field.onChange(val);
                          }}
                          onFocus={() => {
                            if (suggestions.length > 0) setShowSuggestions(true);
                          }}
                        />
                      </FormControl>
                      <p className={hintCls}>
                        {field.value.length}/12 digits
                        {searching ? " Â· searchingâ€¦" : ""}
                        {user ? "" : " Â· log in to see saved matches"}
                      </p>
                      {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute z-20 left-0 right-0 mt-1 rounded-xl border border-zinc-600 bg-zinc-900 shadow-xl overflow-hidden">
                          {suggestions.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              className="w-full text-left px-3 py-2.5 hover:bg-orange-500/15 border-b border-zinc-800 last:border-0 flex gap-3 items-center"
                              onClick={() => applySavedCard(c)}
                            >
                              {c.photoDataUrl ? (
                                <img
                                  src={c.photoDataUrl}
                                  alt=""
                                  className="w-10 h-12 object-cover rounded bg-zinc-800 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-10 h-12 rounded bg-zinc-800 flex-shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="text-sm text-white font-medium truncate">
                                  {c.fullName}
                                </div>
                                <div className="text-xs text-zinc-500 font-mono">
                                  {c.idNumber} Â· edits {c.editCount ?? 0}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={`${labelCls} flex items-center gap-2`}>
                        <Languages className="w-4 h-4 text-orange-500" />
                        Translation Language
                      </FormLabel>
                      <FormControl>
                        <select
                          data-testid="select-language"
                          {...field}
                          className="w-full border border-zinc-600 rounded-md px-3 py-2 bg-zinc-800 text-zinc-100 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        >
                          {INDIAN_LANGUAGES.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <p className={hintCls}>
                        Translation will appear in the box below â€” you can edit it manually
                      </p>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Full Name (English) <span className="text-red-400">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-fullName"
                            placeholder="Enter your full name"
                            className={inputCls}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hindiName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Name (Translated)
                          {translating && (
                            <span className="text-xs text-orange-400 ml-1">translating...</span>
                          )}
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-hindiName"
                            placeholder="Translated name (auto)"
                            className={inputCls}
                            {...field}
                          />
                        </FormControl>
                        <p className={hintCls}>Auto-translated â€” edit manually if incorrect</p>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelCls}>
                        Father&apos;s Name <span className="text-red-400">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-fatherName"
                          placeholder="Enter father's name"
                          className={inputCls}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Gender <span className="text-red-400">*</span>
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            data-testid="radio-gender"
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex gap-6 mt-1"
                          >
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="male" id="male" data-testid="radio-gender-male" />
                              <Label htmlFor="male" className="cursor-pointer text-zinc-300">
                                Male
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="female"
                                id="female"
                                data-testid="radio-gender-female"
                              />
                              <Label htmlFor="female" className="cursor-pointer text-zinc-300">
                                Female
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="other"
                                id="other"
                                data-testid="radio-gender-other"
                              />
                              <Label htmlFor="other" className="cursor-pointer text-zinc-300">
                                Other
                              </Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Date of Birth <span className="text-red-400">*</span>
                        </FormLabel>
                        <FormControl>
                          <DobInput value={field.value} onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Full Address (English) <span className="text-red-400">*</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-address"
                            placeholder="C/O: ..., Village, PO, DIST, State - PIN"
                            rows={4}
                            className={`${inputCls} resize-none`}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hindiAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>
                          Address (Translated)
                          {translating && (
                            <span className="text-xs text-orange-400 ml-1">translating...</span>
                          )}
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-hindiAddress"
                            placeholder="Translated address (auto)"
                            rows={4}
                            className={`${inputCls} resize-none`}
                            {...field}
                          />
                        </FormControl>
                        <p className={hintCls}>Edit manually if translation is incorrect</p>
                      </FormItem>
                    )}
                  />
                </div>




                <div>
                  <Label className={labelCls}>
                    Photo <span className="text-red-400">*</span>
                  </Label>
                  <div
                    data-testid="photo-upload-area"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`mt-2 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-orange-500 bg-orange-500/10"
                        : photoDataUrl
                        ? "border-green-500/50 bg-green-500/10"
                        : "border-zinc-600 hover:border-orange-500/60 hover:bg-orange-500/5"
                    }`}
                  >
                    {photoDataUrl ? (
                      <div className="flex flex-col items-center gap-3">
                        <img
                          src={photoDataUrl}
                          alt="Uploaded"
                          className="w-28 h-28 object-cover rounded-xl border-4 border-zinc-700 shadow-md"
                        />
                        <p className="text-green-400 font-medium text-sm">
                          Photo uploaded â€” click to change
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-4">
                        <div className="w-14 h-14 bg-orange-500/20 rounded-full flex items-center justify-center">
                          <Upload className="w-6 h-6 text-orange-400" />
                        </div>
                        <div>
                          <p className="font-medium text-zinc-200">
                            Click to upload or drag &amp; drop
                          </p>
                          <p className="text-sm text-zinc-500 mt-1">
                            JPG, PNG supported â€” max 5MB
                          </p>
                        </div>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      data-testid="input-photo"
                      onChange={handleFileInputChange}
                    />
                  </div>
                  {photoError && (
                    <p className="text-sm text-red-400 mt-1">{photoError}</p>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-base rounded-xl shadow-lg shadow-orange-500/20 transition-all"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing...
                      </>
                    ) : isEditing ? (
                      "Update & Generate Aadhaar Print"
                    ) : (
                      "Generate Aadhaar Print"
                    )}
                  </Button>
                  <p className="text-xs text-center text-zinc-500 mt-3 flex items-center justify-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Your data is processed securely and not stored permanently
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
