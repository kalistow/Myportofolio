# Kalistowen Bie — Portfolio Website

> Personal portfolio website untuk Mahasiswa Teknologi Informasi dengan spesialisasi Cybersecurity, Desain Grafis, dan Fotografi.

---

## 🚀 Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | HTML5, Vanilla CSS3, Vanilla JavaScript |
| Backend/DB | Supabase (PostgreSQL) |
| UI Library | Font Awesome 6, Swiper.js 11, Google Fonts (Poppins) |
| Hosting | Static hosting (Netlify / GitHub Pages / Vercel) |

---

## 📁 Struktur Proyek

```
portflio/
├── index.html              # Halaman utama portfolio (entry point)
├── admin.html              # Panel admin untuk manajemen konten
│
├── src/                    # Source code utama
│   ├── style.css           # Global stylesheet (tema, komponen, responsive)
│   ├── script.js           # Logic utama portfolio (Supabase fetch, render, animasi)
│   └── particles.js        # Animasi partikel di hero section
│
├── admin/                  # Kode khusus panel admin
│   └── admin.js            # Logic CRUD admin (portfolio, experience, skills)
│
├── config/                 # Konfigurasi environment
│   └── config.js           # Supabase URL & Anon Key, init client
│
├── assets/                 # File statis (gambar, audio, ikon)
│   ├── images/
│   │   ├── profile/        # Foto profil
│   │   ├── portfolio/      # Gambar cover proyek
│   │   └── others/         # Gambar lainnya
│   ├── audio/              # File audio
│   ├── icons/              # Ikon custom
│   └── logo/               # Logo website
│
├── docs/                   # Dokumentasi proyek
│   ├── README.md           # Dokumen ini
│   └── STRUCTURE.md        # Penjelasan detail struktur
│
└── .vscode/                # Konfigurasi editor
```

---

## ⚙️ Cara Menjalankan Lokal

### Opsi 1: Live Server (Direkomendasikan)
```bash
# Install ekstensi "Live Server" di VS Code
# Klik kanan index.html → Open with Live Server
```

### Opsi 2: Python HTTP Server
```bash
cd d:/portflio
python -m http.server 3000
# Buka http://localhost:3000
```

### Opsi 3: Node.js
```bash
npx serve .
```

---

## 🌐 Deployment

### Netlify (Drag & Drop)
1. Build folder tidak diperlukan (pure static)
2. Upload seluruh folder `portflio/` ke Netlify Drop
3. Pastikan `index.html` ada di root

### GitHub Pages
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/portfolio.git
git push -u origin main
# Enable GitHub Pages di repository Settings → Pages → Branch: main
```

### Vercel
```bash
npm i -g vercel
vercel --prod
```

---

## 🗄️ Database (Supabase)

### Tabel yang digunakan:
| Tabel | Konten |
|---|---|
| `projects` | Data portfolio (judul, deskripsi, gambar, tech stack, links) |
| `project_images` | Galeri dokumentasi untuk slider project |
| `experience` | Data pengalaman kerja & pendidikan |
| `skills` | Skill set dengan ikon & kategori |
| `cv_requests` | Request akses CV dari pengunjung |

### Konfigurasi
Edit `config/config.js` untuk mengganti Supabase credentials:
```js
const SUPABASE_URL = 'your-project-url';
const SUPABASE_ANON_KEY = 'your-anon-key';
```

---

## 🎨 Tema Warna

| Variable CSS | Warna | Peran |
|---|---|---|
| `--background-color` | `#FDF7F4` | Background utama (light mode) |
| `--primary-color` | `#8EB486` | Sage green — aksen, tombol, heading |
| `--text-color` | `#2a3528` | Teks utama |
| `--surface-color` | `#FFFFFF` | Card & panel background |

Dark mode: `--background-color: #002a1f`, `--primary-color: #4A9782`

---

## 📱 Responsivitas

| Breakpoint | Target |
|---|---|
| `> 1024px` | Desktop |
| `≤ 1024px` | Tablet |
| `≤ 768px` | Mobile (hamburger menu aktif) |
| `≤ 480px` | Small phone |
| `≤ 360px` | Extra small |

---

## 🔐 Admin Panel

Akses: `[domain]/admin.html`

Fitur:
- Login dengan Supabase Auth
- CRUD Portfolio Projects (dengan upload gambar ke Supabase Storage)
- CRUD Experience & Education
- CRUD Skills dengan icon devicon
- Manajemen CV Request dengan status approval

---

*Dibuat dengan ❤️ oleh Kalistowen Bie*
