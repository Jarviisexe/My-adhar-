import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { getFormData } from "@/lib/formStore";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Download,
  Printer,
  AlertCircle,
} from "lucide-react";
import { translate } from "@/lib/translate";

function fmtDate(s: string) {
  if (!s) return "";
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new window.Image();
    // same-origin public assets don't need CORS; setting it can break some hosts
    img.onload = () => res(img);
    img.onerror = () => rej(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/** Try several paths so template works on local + GitHub Pages */
async function loadTemplateImage(): Promise<HTMLImageElement> {
  const base = import.meta.env.BASE_URL || "/";
  const candidates = [
    `${base}aadhaar-template.png`,
    `${base}aadhaar-template.jpg`,
    "/aadhaar-template.png",
    "./aadhaar-template.png",
    "aadhaar-template.png",
  ];
  let lastErr: unknown;
  for (const src of candidates) {
    try {
      return await loadImage(src);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("Template image not found");
}


function ensureLocalFonts(): void {
  if (document.getElementById("aadhaar-local-fonts")) return;
  const base = import.meta.env.BASE_URL || "/";
  const style = document.createElement("style");
  style.id = "aadhaar-local-fonts";
  style.textContent = `
@font-face {
  font-family: "Kokila";
  src: url("${base}fonts/Kokila-Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Myriad Pro";
  src: url("${base}fonts/MyriadPro-Regular.otf") format("opentype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Myriad Pro";
  src: url("${base}fonts/MyriadPro-Bold.otf") format("opentype");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
`;
  document.head.appendChild(style);
}

function buildAddressLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function renderAadhaar(
  canvas: HTMLCanvasElement,
  data: {
    fullName: string;
    hindiName?: string;
    fatherName: string;
    gender: string;
    dateOfBirth: string;
    address: string;
    hindiAddress?: string;
    idNumber: string;
    photoDataUrl: string | null;
  },
  vid: string,
) {
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1240, 1754);

  try {
    const template = await loadTemplateImage();
    ctx.drawImage(template, 0, 0, 1240, 1754);
  } catch (e) {
    console.error("Aadhaar template failed to load:", e);
    // draw a simple fallback border so user knows template is missing
    ctx.strokeStyle = "#c4a35a";
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 1200, 1714);
    ctx.fillStyle = "#b71c1c";
    ctx.font = "28px sans-serif";
    ctx.fillText("Template image missing (aadhaar-template.png)", 40, 60);
  }

  if (data.photoDataUrl) {
    try {
      const photo = await loadImage(data.photoDataUrl);
      const dx = 167,
        dy = 188,
        dw = 215,
        dh = 260;
      const targetA = dw / dh;
      const srcA = photo.width / photo.height;
      let sx = 0,
        sy = 0,
        sw = photo.width,
        sh = photo.height;
      if (srcA > targetA) {
        sw = photo.height * targetA;
        sx = (photo.width - sw) / 2;
      } else {
        sh = photo.width / targetA;
        sy = (photo.height - sh) / 2;
      }
      ctx.drawImage(photo, sx, sy, sw, sh, dx, dy, dw, dh);
    } catch {
      /* skip */
    }
  }

  const gH =
    data.gender === "male"
      ? "पुरुष"
      : data.gender === "female"
      ? "महिला"
      : "अन्य";
  const gE =
    data.gender === "male"
      ? "Male"
      : data.gender === "female"
      ? "Female"
      : "Other";
  const aadhaar = data.idNumber.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3");

  ctx.fillStyle = "#1a1a1a";

  const drawEn = (text: string, x: number, y: number) => {
    const prevFill = ctx.fillStyle;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillText(text, x, y);
    ctx.fillStyle = prevFill;
  };

  const textX = 430;

  // Balanced sizes: Hindi ≈ English, name > DOB/gender (same on all devices)
  const FRONT_FONT_HI =
    "36px 'Noto Sans Devanagari', 'Kokila', sans-serif";
  const FRONT_FONT_EN = "34px 'Noto Sans', sans-serif";
  const FRONT_FONT_SMALL =
    "28px 'Noto Sans Devanagari', 'Noto Sans', sans-serif";
  const FRONT_FONT_SMALL_EN = "28px 'Noto Sans', sans-serif";

  ctx.font = FRONT_FONT_HI;
  ctx.fillText(data.hindiName || data.fullName, textX, 213);

  ctx.font = FRONT_FONT_EN;
  drawEn(data.fullName, textX, 258);

  // DOB — Hindi + English same size
  ctx.font = FRONT_FONT_SMALL;
  const dobHi = "जन्म तिथि/";
  const dobEn = `DOB: ${fmtDate(data.dateOfBirth)}`;
  const dobHiW = ctx.measureText(dobHi).width;
  ctx.fillText(dobHi, textX, 308);
  {
    const prev = ctx.fillStyle;
    ctx.fillStyle = "#000";
    ctx.font = FRONT_FONT_SMALL_EN;
    ctx.fillText(dobEn, textX + dobHiW, 308);
    ctx.fillStyle = prev;
  }

  // Gender — Hindi + English same size (Male was wrongly 36px before)
  ctx.font = FRONT_FONT_SMALL;
  const genHi = `${gH} / `;
  const genHiW = ctx.measureText(genHi).width;
  ctx.fillText(genHi, textX, 355);
  {
    const prev = ctx.fillStyle;
    ctx.fillStyle = "#000";
    ctx.font = FRONT_FONT_SMALL_EN;
    ctx.fillText(gE, textX + genHiW, 355);
    ctx.fillStyle = prev;
  }

  ctx.font = "bold 52px 'Noto Sans', sans-serif";
  ctx.textAlign = "center";
  (ctx as any).letterSpacing = "3px";
  drawEn(aadhaar, 620, 715);
  (ctx as any).letterSpacing = "0px";
  ctx.textAlign = "left";

  const backY = 995;
  const X = 118;
  const ADDR_W = 610;
  const LH = 36;

  const englishAddr = data.address.replace(/\n/g, ", ");
  // Hindi + English address SAME size so one doesn't look bigger
  const ADDR_FONT_HI = "28px 'Noto Sans Devanagari', 'Noto Sans', sans-serif";
  const ADDR_FONT_EN = "28px 'Noto Sans', sans-serif";
  const ADDR_LABEL = "24px 'Noto Sans Devanagari', 'Noto Sans', sans-serif";
  const ADDR_LABEL_EN = "24px 'Noto Sans', sans-serif";

  ctx.font = ADDR_FONT_EN;
  const engLines = buildAddressLines(ctx, englishAddr, ADDR_W);

  const hindiAddr = (data.hindiAddress || "").replace(/\n/g, ", ");
  ctx.font = ADDR_FONT_HI;
  const hinLines = hindiAddr ? buildAddressLines(ctx, hindiAddr, ADDR_W) : [];

  ctx.font = ADDR_LABEL;
  ctx.fillText("पता:", X, backY + 145);

  ctx.font = ADDR_FONT_HI;
  let y = backY + 178;
  hinLines.forEach((line) => {
    ctx.fillText(line, X, y);
    y += LH;
  });

  y += 6;
  ctx.font = ADDR_LABEL_EN;
  drawEn("Address:", X, y);
  y += LH;

  ctx.font = ADDR_FONT_EN;
  engLines.forEach((line) => {
    drawEn(line, X, y);
    y += LH;
  });

  ctx.font = "bold 52px 'Noto Sans', sans-serif";
  ctx.textAlign = "center";
  (ctx as any).letterSpacing = "3px";
  drawEn(aadhaar, 620, backY + 615);
  (ctx as any).letterSpacing = "0px";

  ctx.font = "bold 30px 'Noto Sans', sans-serif";
  drawEn(`VID : ${vid}`, 620, backY + 655);
  ctx.textAlign = "left";
}

function makeVid(_idNumber: string): string {
  const grp = () => Math.floor(1000 + Math.random() * 9000).toString();
  return `${grp()} ${grp()} ${grp()} ${grp()}`;
}

export default function DocumentPage() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, configured } = useAuth();

  // Require Google login for document
  useEffect(() => {
    if (!configured || authLoading) return;
    if (!user) setLocation("/");
  }, [user, authLoading, configured, setLocation]);
  const [data] = useState(() => getFormData());

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vidRef = useRef<string>(makeVid(""));
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bypass guard: only accessible right after a paid Form submit
  useEffect(() => {
    if (!data) {
      setLocation("/form");
      return;
    }
    if (sessionStorage.getItem("printPaid") !== "1") {
      setLocation("/form");
    }
  }, [data, setLocation]);

  const drawCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    setReady(false);

    ensureLocalFonts();

    // Wait until the same web fonts are ready on mobile & PC
    try {
      await document.fonts.ready;
      await Promise.all([
        document.fonts.load("400 42px 'Noto Sans Devanagari'"),
        document.fonts.load("400 36px 'Noto Sans'"),
        document.fonts.load("700 52px 'Noto Sans'"),
        document.fonts.load("400 30px 'Noto Sans Devanagari'"),
        document.fonts.load("400 42px 'Kokila'"),
      ]);
      // small delay helps slow mobile networks finish applying faces
      await new Promise((r) => setTimeout(r, 50));
    } catch {
      /* render with fallbacks if a face fails */
    }

    const [hindiName, hindiAddress] = await Promise.all([
      data.hindiName?.trim()
        ? Promise.resolve(data.hindiName)
        : translate(data.fullName, "hi"),
      data.hindiAddress?.trim()
        ? Promise.resolve(data.hindiAddress)
        : translate(data.address, "hi"),
    ]);

    await renderAadhaar(
      canvas,
      { ...data, hindiName, hindiAddress },
      vidRef.current,
    );
    setReady(true);
  }, [data]);

  useEffect(() => {
    drawCard();
  }, [drawCard]);

  const filenameSafeName = useMemo(
    () => (data?.fullName ?? "aadhaar").replace(/\s+/g, "_"),
    [data?.fullName],
  );

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filenameSafeName}_Aadhaar.png`;
    a.click();
  }

  function handlePrint() {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;
    const url = canvas.toDataURL("image/png");
    const w = window.open("", "_blank", "width=900,height=1200");
    if (!w) {
      setError("Popup blocked. Please allow popups and try again.");
      return;
    }
    w.document.write(`<!doctype html><html><head><title>Print</title>
<style>
  @page { size: A4; margin: 0; }
  html,body { margin:0; padding:0; background:#fff; }
  img { width: 100%; height: auto; display:block; }
</style>
</head><body>
<img id="i" src="${url}" />
<script>
  const i = document.getElementById('i');
  function go() { window.focus(); window.print(); setTimeout(()=>window.close(), 500); }
  if (i.complete) go(); else i.onload = go;
</script>
</body></html>`);
    w.document.close();
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-zinc-900 py-8 px-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-5 print:hidden">
          <Button
            variant="outline"
            data-testid="button-back"
            onClick={() => setLocation("/form")}
            className="border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Edit Details
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              data-testid="button-print"
              onClick={handlePrint}
              disabled={!ready}
              className="border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white disabled:opacity-50"
            >
              <Printer className="w-4 h-4 mr-1" /> Print
            </Button>
            <Button
              data-testid="button-download"
              onClick={handleDownload}
              disabled={!ready}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-1" /> Download
            </Button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 mb-3 print:hidden">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div
              className="text-xs text-red-300 font-medium"
              data-testid="text-error"
            >
              {error}
            </div>
          </div>
        )}

        <div className="relative bg-white shadow-xl rounded overflow-hidden">
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80 z-10">
              <div className="text-sm text-zinc-300 animate-pulse">
                Generating preview...
              </div>
            </div>
          )}
          <canvas
            ref={canvasRef}
            id="aadhaar-canvas"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        <p className="text-center text-xs text-zinc-500 mt-4 print:hidden">
          Paid · Full HD 1240×1754 PNG
        </p>
      </div>
    </div>
  );
}
