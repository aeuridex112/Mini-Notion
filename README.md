# Mini Notion - AI-Powered Note Taking App

![Mini Notion](https://img.shields.io/badge/Status-Active-success)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)

Aplikasi catatan modern dengan fitur AI menggunakan Google Gemini untuk auto-summarize dan tag generation. Mendukung kolaborasi grup, markdown editing, file upload, dan PDF export.

## ✨ Fitur Utama

- 🤖 **AI-Powered**: Auto-generate summary dan tags menggunakan Google Gemini
- 📝 **Markdown Editor**: Rich text editing dengan live preview
- 👥 **Group Collaboration**: Berbagi catatan dalam grup
- 📎 **File Upload**: Upload gambar dan dokumen
- 📄 **PDF Export**: Export catatan ke format PDF
- ⚡ **Auto-Save**: Simpan otomatis setiap 3 detik
- 🎨 **Color Coding**: Kategorisasi dengan warna
- 📌 **Pin Notes**: Pin catatan penting
- 🔍 **Search**: Cari berdasarkan konten atau tags
- ⌨️ **Slash Commands**: Quick formatting dengan `/` commands

## 🏗️ Struktur Proyek

```
d:\Antigravity/
├── client/                 # Frontend React + TypeScript
│   ├── src/
│   │   ├── components/    # UI Components
│   │   ├── contexts/      # React Context (Auth)
│   │   ├── pages/         # Login & Dashboard
│   │   ├── services/      # API & Gemini services
│   │   └── types.ts       # TypeScript types
│   └── vite.config.ts     # Vite configuration
│
└── server/                # Backend Node.js + Express
    ├── src/
    │   └── index.js       # Main server file
    ├── data.json          # Database (JSON)
    └── uploads/           # Uploaded files
```

## 🚀 Tech Stack

### Frontend
- **React 19.2.0** - UI Framework
- **TypeScript 5.9.3** - Type Safety
- **Vite 7.2.2** - Build Tool & Dev Server
- **React Router** - Navigation
- **React Markdown** - Markdown Rendering
- **Lucide React** - Icons
- **Google Gemini AI** - AI Features
- **html2pdf.js** - PDF Export

### Backend
- **Node.js** - Runtime
- **Express 4.18.3** - Web Framework
- **Multer** - File Upload
- **CORS** - Cross-Origin Support
- **Helmet** - Security
- **Morgan** - Logging
- **JSON Database** - Simple data persistence

## 📦 Instalasi

### Prerequisites
- Node.js (v18 atau lebih baru)
- npm atau yarn
- Google Gemini API Key

### Setup

1. **Clone repository**
```bash
git clone <repository-url>
cd Antigravity
```

2. **Install dependencies**

Frontend:
```bash
cd client
npm install
```

Backend:
```bash
cd server
npm install
```

3. **Setup Environment Variables**

Buat file `.env` di folder `client`:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Buat file `.env` di folder `server`:
```env
PORT=3000
```

4. **Jalankan Aplikasi**

Terminal 1 - Backend:
```bash
cd server
npm start
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

5. **Akses Aplikasi**
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`

## 🎯 Cara Penggunaan

1. **Login**: Masukkan username dan nama grup
2. **Create Note**: Klik tombol `+` di pojok kanan bawah
3. **Write**: Tulis catatan dengan Markdown
4. **Slash Commands**: Ketik `/` untuk quick formatting
5. **Upload**: Klik icon paperclip untuk upload file
6. **Export PDF**: Klik icon download untuk export
7. **AI Processing**: AI akan otomatis generate summary dan tags

## 🔑 Keyboard Shortcuts

- `Ctrl+S` - Save note
- `Esc` - Close editor
- `/` - Open slash commands menu

## 🤝 Kontribusi

Contributions are welcome! Silakan buat pull request atau issue.

## 📝 License

MIT License

## 👨‍💻 Author

Created with ❤️ by Adrian

---

**Note**: Proyek ini dibuat untuk pembelajaran dan demonstrasi fitur AI dalam aplikasi note-taking.
