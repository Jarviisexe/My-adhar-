let installed = false;

export function installAntiTamper(): void {
  if (installed) return;
  installed = true;

  const isProd = import.meta.env.PROD;

  const blockContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  const blockedKey = (e: KeyboardEvent): boolean => {
    if (e.key === "F12") return true;
    if (e.ctrlKey && e.shiftKey && ["I", "i", "J", "j", "C", "c"].includes(e.key)) {
      return true;
    }
    if (e.metaKey && e.altKey && ["I", "i", "J", "j", "C", "c"].includes(e.key)) {
      return true;
    }
    if (e.ctrlKey && (e.key === "U" || e.key === "u")) return true;
    if (e.ctrlKey && e.shiftKey && (e.key === "K" || e.key === "k")) return true;
    return false;
  };

  const blockKeydown = (e: KeyboardEvent) => {
    if (blockedKey(e)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  document.addEventListener("contextmenu", blockContextMenu, { capture: true });
  document.addEventListener("keydown", blockKeydown, { capture: true });

  const style = document.createElement("style");
  style.id = "anti-tamper-style";
  style.textContent = `
    img, svg, canvas {
      -webkit-user-drag: none;
      user-select: none;
    }
    body {
      -webkit-tap-highlight-color: transparent;
    }
  `;
  document.head.appendChild(style);

  if (!isProd) return;

  const showWarning = () => {
    if (document.getElementById("__tamper_overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "__tamper_overlay";
    overlay.setAttribute(
      "style",
      [
        "position:fixed",
        "inset:0",
        "z-index:2147483647",
        "background:#0f172a",
        "color:#f97316",
        "display:flex",
        "flex-direction:column",
        "align-items:center",
        "justify-content:center",
        "text-align:center",
        "padding:24px",
        "font-family:Inter,system-ui,sans-serif",
      ].join(";"),
    );
    overlay.innerHTML = `
      <div style="max-width:420px">
        <div style="font-size:64px;line-height:1;margin-bottom:16px">🔒</div>
        <div style="font-size:22px;font-weight:700;color:#fff;margin-bottom:8px">Secure session</div>
        <div style="font-size:14px;color:#cbd5e1;line-height:1.6">
          For your safety, this app does not allow developer tools or automated capture of session data.
          Please close any inspection tools and refresh the page to continue.
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  };

  const removeWarning = () => {
    document.getElementById("__tamper_overlay")?.remove();
  };

  let devtoolsOpen = false;

  const checkBySize = () => {
    const widthGap = window.outerWidth - window.innerWidth;
    const heightGap = window.outerHeight - window.innerHeight;
    const threshold = 180;
    const opened = widthGap > threshold || heightGap > threshold;
    if (opened && !devtoolsOpen) {
      devtoolsOpen = true;
      showWarning();
    } else if (!opened && devtoolsOpen) {
      devtoolsOpen = false;
      removeWarning();
    }
  };

  setInterval(checkBySize, 1000);

  const trapElement = document.createElement("div");
  Object.defineProperty(trapElement, "id", {
    get() {
      if (!devtoolsOpen) {
        devtoolsOpen = true;
        showWarning();
      }
      return "__devtools_trap";
    },
  });
  setInterval(() => {
    try {
      // eslint-disable-next-line no-console
      console.dir(trapElement);
      // eslint-disable-next-line no-console
      console.clear();
    } catch {
      /* noop */
    }
  }, 2000);

  try {
    Object.defineProperty(window, "__REPLIT_DEBUG_DETECT__", {
      get() {
        if (!devtoolsOpen) {
          devtoolsOpen = true;
          showWarning();
        }
        return undefined;
      },
    });
  } catch {
    /* noop */
  }
}
