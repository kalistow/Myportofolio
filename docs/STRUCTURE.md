# Struktur File Detail

## 📄 Root Level

| File | Deskripsi |
|---|---|
| `index.html` | Entry point utama — wajib di root untuk hosting |
| `admin.html` | Panel admin — protected via Supabase Auth |

> **Catatan Hosting**: `index.html` dan `admin.html` HARUS tetap di root folder.
> File HTML tidak bisa dipindah ke subfolder karena hosting statis mengandalkan root sebagai base URL.

---

## 📁 src/

Berisi semua source code frontend inti.

### `src/style.css`
- **CSS Variables** — palet warna, spacing, shadow, transisi
- **Global Reset** — box-model, font, scroll behavior
- **Header & Nav** — layout header, hamburger mobile, theme toggle
- **Hero Section** — animasi partikel, layout flex, tombol CTA
- **About Section** — grid 2-kolom, stat cards dengan animasi counter
- **Skills Section** — grid auto-fit, skill cards dengan hover effects
- **Portfolio Section** — Swiper slider, filter buttons, project cards
- **Experience Section** — accordion collapsible dengan scroll container
- **Contact Section** — dua card (info + social media)
- **Modals** — project detail, profile modal, CV request, lightbox
- **Responsive** — media queries 1024px / 768px / 480px / 360px

### `src/script.js`
- Theme toggle (dark/light mode) + localStorage
- Mobile hamburger menu (open/close/ESC/scroll-close)
- Smooth scrolling navigasi
- Active nav link detection saat scroll
- Typed text animation
- Fetch & render Portfolio dari Supabase
- Fetch & render Experience + Education (accordion)
- Fetch & render Skills (grouped by category)
- Counter animasi statistics (Projects, Certificates, Skills)
- Project detail modal (open/close + galeri slider)
- CV Request modal (form submit ke Supabase)
- Image Lightbox dengan zoom in/out

### `src/particles.js`
- Canvas-based constallation particle network
- Mouse interaction (repulsion effect)
- Responsive particle count (mobile: 30, desktop: 60)
- Menggunakan `--primary-color` CSS variable untuk warna

---

## 📁 admin/

### `admin/admin.js`
- Supabase Auth (login, logout, session check)
- Dashboard stats (total requests, projects, experience)
- Tab switching (Requests, Portfolio, Experience, Skills)
- **Requests**: fetch, approve, reject CV requests
- **Projects**: CRUD + upload cover image + galeri ke Supabase Storage
- **Experience**: CRUD accordion items
- **Skills**: CRUD dengan icon picker (devicon + FontAwesome)
- Edit mode dengan pre-fill form data
- Delete dengan konfirmasi

---

## 📁 config/

### `config/config.js`
- Supabase project URL
- Supabase anon public key
- Inisialisasi Supabase client (`createClient`)

> **⚠️ Keamanan**: File ini menggunakan `anon key` yang aman untuk public.
> Jangan pernah menyimpan `service_role` key di frontend.

---

## 📁 assets/

### `assets/images/profile/`
- `myprofilfto.jpeg` — foto profil utama (hero + about section)

### `assets/images/portfolio/`
- Cover image project (lokal, sebagai fallback)
- Utamanya gambar di-serve dari Supabase Storage

### `assets/images/others/`
- Gambar tambahan lainnya

### `assets/audio/`
- File audio (jika ada sound effect)

### `assets/icons/` & `assets/logo/`
- Custom icon dan logo brand

---

## 🔄 Alur Data

```
Browser
  │
  ├── index.html (entry)
  │     ├── src/style.css    (visual)
  │     ├── config/config.js (init Supabase)
  │     └── src/script.js    (fetch data → render DOM)
  │
  └── admin.html
        ├── src/style.css
        ├── config/config.js
        └── admin/admin.js   (CRUD via Supabase API)
              │
              └── Supabase API
                    ├── projects table
                    ├── project_images table
                    ├── experience table
                    ├── skills table
                    ├── cv_requests table
                    └── Storage (gambar upload)
```
