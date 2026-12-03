# Aadhaar Print (Personal / Learning)

Static Vite + React frontend. **No backend, no payments required** for the form → print flow.

> **Legal (India):** Fake / unauthorized Aadhaar card banana illegal hai.  
> Sirf personal learning ke liye use karo. Real Aadhaar sirf UIDAI / authorized center se.

---

## Live link (GitHub Pages)

Repo push + Pages enable ke baad link aisa hoga:

```
https://YOUR_USERNAME.github.io/REPO_NAME/
```

Example: `https://rahul123.github.io/aadhaar-print/`

---

## 1. GitHub pe upload (ek baar)

### A. Naya repo banao
1. https://github.com/new
2. Repository name: `aadhaar-print` (ya jo bhi chaho — **yahi naam base path mein use hoga**)
3. **Public** select karo
4. **Add a README mat tick karo** (empty repo)
5. Create repository

### B. PC se push

```bash
# project folder mein
cd aadhaar-print

git init
git add .
git commit -m "Aadhaar Print - static frontend for GitHub Pages"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aadhaar-print.git
git push -u origin main
```

(`YOUR_USERNAME` aur repo name apna daalo.)

---

## 2. GitHub Pages ON karo (ek baar)

1. Repo page pe jao → **Settings** → left menu **Pages**
2. **Source** = **GitHub Actions**
3. Save

Phir:
- **Actions** tab pe jao
- "Deploy to GitHub Pages" workflow run hoga (1–2 min)
- Green tick ke baad link mil jayega:

```
https://YOUR_USERNAME.github.io/aadhaar-print/
```

Har baar `main` pe push karoge, site auto-update ho jayegi.

---

## Local run (optional)

```bash
npm install
npm run dev
```

Browser: http://localhost:5173

---

## Notes

- Payment / Clerk / Wallet / Admin **band** hain — personal use ke liye zaroori nahi.
- Card canvas pe generate hota hai, browser se Download / Print kar sakte ho.
- Template: `public/aadhaar-template.png`

Agar 404 aaye to check karo:
1. Repo name aur `VITE_BASE` match kar rahe hain (workflow auto set karta hai)
2. Pages → Source = GitHub Actions
3. Actions tab mein last run green hai
