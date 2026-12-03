import { useState, useRef, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { saveFormData } from "@/lib/formStore";
import { translate, INDIAN_LANGUAGES } from "@/lib/translate";
import { adminMe } from "@/lib/adminApi";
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
  ShieldCheck,
} from "lucide-react";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function DobInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const parsed = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const [dd, setDd] = useState(parsed ? parsed[3] : "");
  const [mm, setMm] = useState(parsed ? parsed[2] : "");
  const [yyyy, setYyyy] = useState(parsed ? parsed[1] : "");

  const push = (d: string, mo: string, y: string) => {
    if (d && mo && y) onChange(`${y}-${mo}-${d}`);
    else if (value) onChange("");
  };
  const onDd = (v: string) => {
    setDd(v);
    push(v, mm, yyyy);
  };
  const onMm = (v: string) => {
    setMm(v);
    push(dd, v, yyyy);
  };
  const onYy = (v: string) => {
    setYyyy(v);
    push(dd, mm, v);
  };

  const years: string[] = [];
  const cy = new Date().getFullYear();
  for (let y = cy; y >= cy - 110; y--) years.push(String(y));

  return (
    <div className="grid grid-cols-3 gap-2">
      <select
        value={dd}
        onChange={(e) => onDd(e.target.value)}
        className="border border-gray-300 rounded-md px-2 py-2 bg-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        data-testid="dob-day"
      >
        <option value="">DD</option>
        {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map(
          (d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ),
        )}
      </select>
      <select
        value={mm}
        onChange={(e) => onMm(e.target.value)}
        className="border border-gray-300 rounded-md px-2 py-2 bg-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        data-testid="dob-month"
      >
        <option value="">Month</option>
        {MONTHS.map((m, i) => (
          <option key={m} value={String(i + 1).padStart(2, "0")}>
            {m}
          </option>
        ))}
      </select>
      <select
        value={yyyy}
        onChange={(e) => onYy(e.target.value)}
        className="border border-gray-300 rounded-md px-2 py-2 bg-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
        data-testid="dob-year"
      >
        <option value="">YYYY</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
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

export default function AdminPrintPage() {
  const [, setLocation] = useLocation();
  const [authChecked, setAuthChecked] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>("");
  const [translating, setTranslating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Admin gate
  useEffect(() => {
    adminMe().then((r) => {
      if (!r.admin) {
        setLocation("/admin/login");
      } else {
        setAuthChecked(true);
      }
    });
  }, [setLocation]);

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

  const fullName = form.watch("fullName");
  const address = form.watch("address");
  const language = form.watch("language");

  useEffect(() => {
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

  const onSubmit = (values: FormValues) => {
    if (!photoDataUrl) {
      setPhotoError("Please upload a photo");
      return;
    }
    saveFormData({ ...values, photoDataUrl });
    // Bypass payment guard — admin print is free
    sessionStorage.setItem("printPaid", "1");
    sessionStorage.setItem("printJobId", "admin");
    setLocation("/document");
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-400 text-sm">Checking admin session…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setLocation("/admin")}
            className="flex items-center gap-2 text-gray-600 border-gray-300 hover:bg-gray-50"
            data-testid="button-back-admin"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin
          </Button>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin · Free Print
          </span>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl mb-4 shadow-lg">
            <FileText className="w-8 h-8 text-orange-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Admin Aadhaar Print
          </h1>
          <p className="text-gray-500 mt-2">
            Generate an Aadhaar print without any wallet charge.
          </p>
        </div>

        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-gray-800 flex items-center gap-2">
              <User className="w-5 h-5 text-orange-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium flex items-center gap-2">
                        <Languages className="w-4 h-4 text-orange-500" />
                        Translation Language
                      </FormLabel>
                      <FormControl>
                        <select
                          data-testid="select-language"
                          {...field}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        >
                          {INDIAN_LANGUAGES.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <p className="text-xs text-gray-400 mt-1">
                        Translation will appear in the box below — you can edit
                        it manually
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
                        <FormLabel className="text-gray-700 font-medium">
                          Full Name (English){" "}
                          <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-fullName"
                            placeholder="Enter full name"
                            className="border-gray-300 focus:border-orange-500"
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
                        <FormLabel className="text-gray-700 font-medium">
                          Name (Translated)
                          {translating && (
                            <span className="text-xs text-orange-500 ml-1">
                              translating...
                            </span>
                          )}
                        </FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-hindiName"
                            placeholder="Translated name (auto)"
                            className="border-gray-300 focus:border-orange-500"
                            {...field}
                          />
                        </FormControl>
                        <p className="text-xs text-gray-400 mt-1">
                          Auto-translated — edit manually if incorrect
                        </p>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">
                        Father's Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-fatherName"
                          placeholder="Enter father's name"
                          className="border-gray-300 focus:border-orange-500"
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
                        <FormLabel className="text-gray-700 font-medium">
                          Gender <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            data-testid="radio-gender"
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex gap-6 mt-1"
                          >
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="male"
                                id="male"
                                data-testid="radio-gender-male"
                              />
                              <Label
                                htmlFor="male"
                                className="cursor-pointer text-gray-700"
                              >
                                Male
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="female"
                                id="female"
                                data-testid="radio-gender-female"
                              />
                              <Label
                                htmlFor="female"
                                className="cursor-pointer text-gray-700"
                              >
                                Female
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="other"
                                id="other"
                                data-testid="radio-gender-other"
                              />
                              <Label
                                htmlFor="other"
                                className="cursor-pointer text-gray-700"
                              >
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
                        <FormLabel className="text-gray-700 font-medium">
                          Date of Birth <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <DobInput
                            value={field.value}
                            onChange={field.onChange}
                          />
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
                        <FormLabel className="text-gray-700 font-medium">
                          Full Address (English){" "}
                          <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-address"
                            placeholder="C/O: ..., Village, PO, DIST, State - PIN"
                            rows={4}
                            className="border-gray-300 focus:border-orange-500 resize-none"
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
                        <FormLabel className="text-gray-700 font-medium">
                          Address (Translated)
                          {translating && (
                            <span className="text-xs text-orange-500 ml-1">
                              translating...
                            </span>
                          )}
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-hindiAddress"
                            placeholder="Translated address (auto)"
                            rows={4}
                            className="border-gray-300 focus:border-orange-500 resize-none"
                            {...field}
                          />
                        </FormControl>
                        <p className="text-xs text-gray-400 mt-1">
                          Edit manually if translation is incorrect
                        </p>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="idNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">
                        12-Digit Aadhaar Number{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-idNumber"
                          placeholder="Enter 12-digit number"
                          maxLength={12}
                          className="border-gray-300 focus:border-orange-500 font-mono tracking-widest text-lg"
                          {...field}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            field.onChange(val);
                          }}
                        />
                      </FormControl>
                      <p className="text-xs text-gray-400 mt-1">
                        {field.value.length}/12 digits entered
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <Label className="text-gray-700 font-medium">
                    Photo <span className="text-red-500">*</span>
                  </Label>
                  <div
                    data-testid="photo-upload-area"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`mt-2 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-orange-500 bg-orange-50"
                        : photoDataUrl
                          ? "border-green-400 bg-green-50"
                          : "border-gray-300 hover:border-orange-400 hover:bg-orange-50"
                    }`}
                  >
                    {photoDataUrl ? (
                      <div className="flex flex-col items-center gap-3">
                        <img
                          src={photoDataUrl}
                          alt="Uploaded"
                          className="w-28 h-28 object-cover rounded-xl border-4 border-white shadow-md"
                        />
                        <p className="text-sm text-green-700 font-medium">
                          ✓ Photo uploaded — click to change
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="w-8 h-8 text-gray-400" />
                        <p className="text-sm text-gray-600 font-medium">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-xs text-gray-400">
                          PNG, JPG up to 5MB
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileInputChange}
                    data-testid="input-photo-file"
                  />
                  {photoError && (
                    <p
                      className="text-xs text-red-500 mt-2"
                      data-testid="text-photo-error"
                    >
                      {photoError}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-800 font-medium">
                    Admin print mode: no wallet charge will be applied. This
                    option is only available from the admin panel.
                  </div>
                </div>

                <Button
                  type="submit"
                  data-testid="button-admin-generate"
                  className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white font-semibold py-3 text-base rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  Generate Aadhaar Print (Free)
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
