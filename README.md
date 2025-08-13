# 💰 Duwit - Aplikasi Pencatat Keuangan Pribadi

<div align="center">
  <img src="./assets/images/icon.png" alt="Duwit App Logo" width="120" height="120">
  
  <p><em>Aplikasi pencatat keuangan pribadi berbasis Expo untuk penggunaan offline</em></p>
  
  [![React Native](https://img.shields.io/badge/React%20Native-0.79.5-blue.svg)](https://reactnative.dev/)
  [![Expo](https://img.shields.io/badge/Expo-~53.0.20-black.svg)](https://expo.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-~5.8.3-blue.svg)](https://www.typescriptlang.org/)
  [![SQLite](https://img.shields.io/badge/SQLite-Local%20Database-green.svg)](https://www.sqlite.org/)
</div>

## 📖 Deskripsi

Duwit adalah aplikasi pencatat keuangan pribadi yang dirancang untuk membantu pengguna mengelola transaksi harian dan budgeting tanpa memerlukan login atau koneksi internet. Aplikasi ini memberikan kontrol penuh atas data keuangan pribadi dengan antarmuka yang sederhana dan intuitif.

### 🎯 Target Pengguna
- Individu yang ingin memiliki kontrol penuh atas data keuangan pribadi
- Pengguna yang membutuhkan solusi pencatatan keuangan offline
- Orang yang mengutamakan privasi dan keamanan data finansial

## ✨ Fitur Utama

### 🏠 **Beranda**
- 📊 Ringkasan saldo total dari semua aset/dompet
- � TBalance card dengan warna hijau terang (#9AFF00)
- � Draftar transaksi terbaru dengan desain modern
- �️ Totggle untuk menyembunyikan/menampilkan saldo
- � Quigck actions: Transfer dan Tambah transaksi
- 🌙 Dukungan light/dark mode otomatis

### 💳 **Riwayat Transaksi**
- ➕ Tambah transaksi baru (pemasukan/pengeluaran)
- ✏️ Edit dan hapus transaksi dengan long press
- 🔍 Search bar untuk mencari transaksi
- 🏷️ Filter tabs: Semua, Pemasukan, Pengeluaran
- � Filter dropdowns dengan date picker
- 🔄 Transfer antar aset/dompet dari halaman utama
- 📱 Floating action button untuk tambah transaksi
- 🗂️ Export functionality

### 🏷️ **Manajemen Kategori**
- 📝 Tambah, edit, dan hapus kategori
- 🎨 Kustomisasi ikon dan warna kategori
- 📋 Kategori default (makanan, transportasi, gaji, dll.)
- 🔄 Pemisahan kategori pemasukan dan pengeluaran

### 💼 **Manajemen Aset/Dompet**
- 🏦 Kelola berbagai jenis aset (tunai, bank, e-wallet, investasi)
- 💰 Saldo real-time berdasarkan transaksi
- 🎯 Pengaturan saldo awal dan saldo saat ini
- 🎨 Kustomisasi tampilan dengan ikon dan warna
- 📊 Total balance card dengan warna tema
- ✏️ Edit dan hapus aset dengan konfirmasi

### 📊 **Budgeting**
- 🎯 Pengaturan batas pengeluaran per kategori
- 📈 Monitoring progress dengan bar chart
- ⚠️ Notifikasi peringatan mendekati/melebihi budget
- 📋 Laporan perbandingan budget vs pengeluaran aktual

### ⚙️ **Pengaturan**
- 🏷️ Manajemen kategori dengan CategoryManager modal
- �  Export data ke format JSON
- 📥 Import data dari file JSON dengan validasi
- 🗑️ Hapus semua data dengan konfirmasi
- 🌙 Tema mengikuti sistem (light/dark mode otomatis)
- 💱 Mata uang IDR (Indonesian Rupiah)

## 🛠️ Teknologi yang Digunakan

### **Frontend**
- **React Native** (0.79.5) - Framework mobile cross-platform
- **Expo** (~53.0.20) - Platform pengembangan React Native
- **TypeScript** (~5.8.3) - Type safety dan developer experience
- **Expo Router** (~5.1.4) - File-based routing

### **State Management**
- **Zustand** (^5.0.7) - State management yang ringan dan sederhana

### **Database & Storage**
- **SQLite** (expo-sqlite ^15.2.14) - Database lokal untuk semua data
- **Zustand** - State management untuk pengaturan aplikasi

### **UI & UX**
- **Expo Vector Icons** (^14.1.0) - Koleksi ikon
- **React Navigation** (^7.1.6) - Navigasi antar halaman
- **Expo Haptics** (~14.1.4) - Feedback haptic
- **React Native Reanimated** (~3.17.4) - Animasi smooth

### **File Management & Sharing**
- **Expo File System** (^18.1.11) - Export/import data
- **Expo Document Picker** (~13.1.6) - Pemilihan file untuk import
- **React Native Share** - Sharing exported files

## 📁 Struktur Proyek

```
duwit/
├── 📱 app/                          # Halaman aplikasi (Expo Router)
│   ├── (tabs)/                      # Tab navigation
│   │   ├── index.tsx                # Halaman beranda
│   │   ├── transactions.tsx         # Halaman transaksi
│   │   ├── assets.tsx               # Halaman aset/dompet
│   │   ├── budgets.tsx              # Halaman budgeting
│   │   └── settings.tsx             # Halaman pengaturan
│   ├── _layout.tsx                  # Root layout
│   └── +not-found.tsx               # 404 page
├── 🧩 components/                   # Komponen UI reusable
│   ├── ui/                          # Komponen UI dasar
│   │   ├── IconSymbol.tsx           # Icon symbol component
│   │   └── TabBarBackground.tsx     # Tab bar background
│   ├── ThemedText.tsx               # Text dengan tema
│   ├── ThemedView.tsx               # View dengan tema
│   ├── HapticTab.tsx                # Tab dengan haptic feedback
│   ├── Collapsible.tsx              # Collapsible component
│   ├── ExternalLink.tsx             # External link component
│   ├── HelloWave.tsx                # Hello wave animation
│   ├── ParallaxScrollView.tsx       # Parallax scroll view
│   └── CategoryManager.tsx          # Komponen manajemen kategori
├── 🎣 hooks/                        # Custom React hooks
│   ├── useColorScheme.ts            # Hook untuk tema
│   └── useThemeColor.ts             # Hook untuk warna tema
├── 📚 lib/                          # Logic bisnis dan utilities
│   ├── database.ts                  # Service database SQLite
│   ├── store.ts                     # Zustand store
│   └── types.ts                     # TypeScript interfaces
├── 🎨 assets/                       # Asset statis
│   ├── images/                      # Gambar dan ikon
│   └── fonts/                       # Font kustom
├── ⚙️ constants/                    # Konstanta aplikasi
│   └── Colors.ts                    # Definisi warna tema
├── 📋 scripts/                      # Script utilitas
│   └── reset-project.js             # Reset project script
└── 📦 package.json                  # Dependencies dan scripts
```

## 🚀 Instalasi dan Menjalankan Aplikasi

### **Prasyarat**
- Node.js (versi 18 atau lebih baru)
- npm atau yarn
- Expo CLI
- Expo Go app (untuk testing di device)

### **Langkah Instalasi**

1. **Clone repository**
   ```bash
   git clone https://github.com/kungfufafa/duwit
   cd duwit
   ```

2. **Install dependencies**
   ```bash
   npm install
   # atau
   yarn install
   ```

3. **Jalankan aplikasi**
   ```bash
   # Development server
   npm start
   # atau
   expo start
   
   # Untuk platform spesifik
   npm run ios      # iOS simulator
   npm run android  # Android emulator
   npm run web      # Web browser
   ```

4. **Scan QR code** dengan Expo Go app di smartphone untuk testing

### **Scripts yang Tersedia**

```bash
npm start          # Jalankan Expo development server
npm run android    # Jalankan di Android emulator
npm run ios        # Jalankan di iOS simulator
npm run web        # Jalankan di web browser
npm run lint       # Jalankan ESLint
npm run reset-project  # Reset project ke state awal
```

## 📱 Screenshot & Demo

<!-- Placeholder untuk screenshot -->
> 📸 **Screenshot akan ditambahkan setelah UI selesai dikembangkan**

### Fitur yang Dapat Dicoba:
- ✅ Beranda dengan balance card hijau terang dan quick actions
- ✅ Tambah dan kelola transaksi dengan modal form
- ✅ Riwayat transaksi dengan search, filter, dan export
- ✅ Manajemen aset dengan saldo real-time
- ✅ Manajemen kategori dengan ikon dan warna
- ✅ Transfer antar aset dari halaman utama
- ✅ Budget tracking dengan progress monitoring
- ✅ Export/import data JSON
- ✅ Tema light/dark mode otomatis mengikuti sistem
- ✅ Haptic feedback dan animasi smooth


## 🗄️ Database Schema

Aplikasi menggunakan SQLite dengan skema berikut:

### **Tabel Utama**
- `transactions` - Data transaksi dengan note, amount, type, categoryId, assetId, date
- `categories` - Kategori dengan name, type, icon, color, isDefault
- `assets` - Aset dengan name, type, initialBalance, currentBalance, icon, color
- `budgets` - Budget dengan name, amount, period, categoryId, startDate, endDate, isActive
- `settings` - Key-value pairs untuk pengaturan aplikasi

### **Relasi Data**
- Transaction → Category (many-to-one via categoryId)
- Transaction → Asset (many-to-one via assetId)
- Budget → Category (many-to-one via categoryId, optional)
- Budget → Asset (many-to-one via assetId, optional)

### **ID Format**
- Transaction IDs: `txn_${timestamp}_${random}`
- Category IDs: `cat_${name}` atau `cat_${timestamp}_${random}`
- Asset IDs: `asset_${name}` atau `asset_${timestamp}_${random}`
- Budget IDs: `budget_${timestamp}_${random}`

## 🔒 Keamanan & Privasi

- **🔐 Data Lokal**: Semua data disimpan secara lokal di device
- **🚫 No Cloud**: Tidak ada sinkronisasi ke cloud atau server eksternal
- **📱 Offline First**: Aplikasi berfungsi sepenuhnya tanpa internet
- **🔄 Backup**: Export/import manual untuk backup data

## 🤝 Kontribusi

Kami menyambut kontribusi dari komunitas! Berikut cara berkontribusi:

1. **Fork** repository ini
2. **Buat branch** untuk fitur baru (`git checkout -b feature/AmazingFeature`)
3. **Commit** perubahan (`git commit -m 'Add some AmazingFeature'`)
4. **Push** ke branch (`git push origin feature/AmazingFeature`)
5. **Buat Pull Request**

### **Guidelines Kontribusi**
- Gunakan TypeScript untuk type safety
- Ikuti konvensi penamaan yang konsisten
- Tambahkan unit test untuk fitur baru
- Update dokumentasi jika diperlukan
- Pastikan kode lulus ESLint

---

<div align="center">
  <p>Dibuat dengan ❤️ untuk mengelola keuangan pribadi dengan lebih baik</p>
  <p><strong>Duwit App</strong> - Kelola Duwit dengan Mudah</p>
</div>