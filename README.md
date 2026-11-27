# Expense & Budget Visualizer

Aplikasi web responsif dan mobile-friendly untuk mengelola pengeluaran dan budget dengan visualisasi grafik.

## 📁 Struktur Folder

```
├── index.html          # File HTML utama
├── css/
│   └── style.css      # File CSS tunggal
├── js/
│   └── app.js         # File JavaScript tunggal
└── README.md          # Dokumentasi
```

## ✨ Fitur Utama

### Fitur Inti (MVP)
- ✅ **Total Balance** - Menampilkan total pengeluaran yang ter-update otomatis
- ✅ **Input Form** - Form dengan validasi lengkap untuk menambah transaksi
- ✅ **Transaction List** - Daftar transaksi yang dapat di-scroll dengan tombol hapus
- ✅ **Visual Chart** - Pie chart menggunakan Chart.js yang ter-update otomatis

### Optional Challenges (3 dari 5)
1. ✅ **Custom Categories** - Tambah dan hapus kategori kustom
2. ✅ **Sort Transactions** - Urutkan berdasarkan nominal atau kategori
3. ✅ **Dark/Light Mode** - Toggle tema dengan penyimpanan preferensi

## 🔧 Technical Specifications

- **HTML5** - Semantic markup
- **CSS3** - Responsive design dengan CSS Variables untuk theming
- **Vanilla JavaScript** - Tanpa framework atau library tambahan (kecuali Chart.js)
- **LocalStorage API** - Penyimpanan data client-side
- **Chart.js** - Library untuk visualisasi grafik

## 🆕 Update Terbaru

### Perubahan pada `js/app.js`:

#### 1. **Pengecekan Ketersediaan Chart.js**
```javascript
// Fungsi updateChart() sekarang memiliki pengecekan aman
if (typeof Chart === 'undefined') {
    console.warn('Chart.js is not available');
    showChartUnavailableMessage();
    return;
}
```

**Manfaat:**
- Aplikasi tetap berfungsi normal meskipun CDN Chart.js gagal dimuat
- UI lain (balance, form, list, kategori, sort, tema) tetap bisa digunakan
- Pesan informatif ditampilkan: "Grafik tidak dapat dimuat (Chart.js tidak tersedia)."

#### 2. **Penghapusan Kategori Tanpa Konfirmasi**
```javascript
function handleDeleteCategory(categoryName) {
    // Delete without confirmation as requested
    deleteCategory(categoryName);
}
```

**Manfaat:**
- Pengalaman pengguna yang lebih mulus tanpa popup konfirmasi
- Transaksi terkait otomatis dipindahkan ke kategori default pertama (Food)
- Kategori default (Food, Transport, Fun) tidak dapat dihapus

#### 3. **Fitur Baru: Kelola Kategori**
- Tampilan visual daftar kategori dengan tag
- Kategori default ditampilkan dengan styling khusus (gradient)
- Tombol hapus (×) untuk kategori kustom
- Event delegation untuk handling delete

### Perubahan pada `index.html`:
- Menambahkan section "Kelola Kategori" untuk menampilkan daftar kategori
- UI untuk menampilkan kategori dengan tombol hapus

### Perubahan pada `css/style.css`:
- Styling untuk `.category-list-section`
- Styling untuk `.category-tag` (normal dan default)
- Styling untuk `.category-tag-delete` button
- Responsive design untuk kategori tags

## 🚀 Cara Menggunakan

1. **Buka aplikasi**: Buka file `index.html` di browser modern
2. **Tambah transaksi**: Isi form dengan nama item, jumlah, dan kategori
3. **Lihat visualisasi**: Pie chart otomatis ter-update
4. **Kelola kategori**: 
   - Tambah kategori baru dengan tombol "+ Kategori Baru"
   - Hapus kategori kustom dengan tombol × (tanpa konfirmasi)
5. **Urutkan transaksi**: Gunakan dropdown "Urutkan" untuk sorting
6. **Ganti tema**: Klik icon bulan/matahari untuk toggle dark/light mode

## 💾 Penyimpanan Data

Semua data disimpan di browser localStorage:
- **expenseTransactions** - Daftar transaksi
- **expenseCategories** - Daftar kategori (default + kustom)
- **expenseTheme** - Preferensi tema (light/dark)

## 🎨 Kategori

### Kategori Default (Tidak Dapat Dihapus):
- Food
- Transport
- Fun

### Kategori Kustom:
- Dapat ditambahkan sesuai kebutuhan
- Dapat dihapus tanpa konfirmasi
- Saat dihapus, transaksi terkait otomatis dipindahkan ke "Food"

## 📱 Responsive Design

Aplikasi dioptimalkan untuk:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🔒 Validasi

Form memiliki validasi lengkap:
- Nama item tidak boleh kosong
- Jumlah harus angka valid > 0
- Kategori harus dipilih
- Kategori baru tidak boleh duplikat

## 🌐 Browser Support

- Chrome (Latest)
- Firefox (Latest)
- Edge (Latest)
- Safari (Latest)

## 💡 Offline Support

- Aplikasi dapat berfungsi offline setelah dimuat pertama kali
- Jika Chart.js CDN tidak tersedia (offline/gagal), aplikasi tetap berfungsi dengan pesan informatif
- Data tersimpan lokal di browser

## 📝 Format Mata Uang

Menggunakan format **Indonesian Rupiah (IDR)** dengan format:
- Symbol: Rp
- Thousand separator: titik (.)
- Contoh: Rp 50.000

## 🛠️ Troubleshooting

**Q: Grafik tidak muncul?**
A: Pastikan koneksi internet aktif untuk memuat Chart.js dari CDN, atau lihat pesan error di chart container.

**Q: Data hilang setelah refresh?**
A: Pastikan browser tidak dalam mode private/incognito yang menghapus localStorage.

**Q: Kategori tidak bisa dihapus?**
A: Hanya kategori kustom yang bisa dihapus. Kategori default (Food, Transport, Fun) tidak dapat dihapus.

---

Dibuat dengan ❤️ menggunakan Vanilla JavaScript
