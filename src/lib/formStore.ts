export interface FormData {
  fullName: string;
  hindiName?: string;
  fatherName: string;
  gender: "male" | "female" | "other";
  dateOfBirth: string;
  address: string;
  hindiAddress?: string;
  language?: string;
  idNumber: string;
  photoDataUrl: string | null;
}

const STORAGE_KEY = "id_form_data";

export function saveFormData(data: FormData): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getFormData(): FormData | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FormData;
  } catch {
    return null;
  }
}
