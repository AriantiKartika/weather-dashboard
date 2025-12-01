# ☁️ Aplikasi Dashboard Cuaca (Weather Dashboard Application)

Sebuah aplikasi web responsif yang dibangun sebagai tugas akhir mata kuliah Praktikum Pemrograman Web (PPW) B, mendemonstrasikan komunikasi asinkron (AJAX) menggunakan Fetch API, manipulasi data, dan pembaruan UI yang dinamis.

---

## 🎯 Gambaran Umum Proyek

Dashboard ini mengambil data cuaca *real-time* dan prakiraan dari *Web Service* OpenWeatherMap API dan menyajikannya dengan antarmuka pengguna yang modern dan interaktif.

### Detail Proyek
* **Mata Kuliah:** Praktikum Pemrograman Web (PPW) B
* **Nama Mahasiswa:** Arianti Kartika Dewi
* **NPM:** 2315061047

***

## ✨ Fitur-Fitur Utama yang Diimplementasikan

Aplikasi ini telah berhasil mengimplementasikan semua fitur yang disyaratkan dalam spesifikasi tugas akhir.

### 1. Tampilan Cuaca Saat Ini (Current Weather Display)
* **Data Utama:** Menampilkan suhu, kelembaban, dan kecepatan angin.
* **Visualisasi Detail:** Ikon (`fa-tint`/`fa-water` untuk kelembaban, `fa-wind` untuk kecepatan angin) digunakan pada detail yang penting, disusun dalam Grid 2 kolom yang rapi.
* **Grafik Real-time:** **Grafik Tren Suhu** menampilkan visualisasi perubahan suhu historis setiap 5 menit.
* **Gaya Dinamis:** Pewarnaan suhu dinamis (merah/oranye untuk panas) pada suhu utama dan suhu maksimum prakiraan.
<img width="1919" height="1094" alt="image" src="https://github.com/user-attachments/assets/7329d47f-b185-4297-8883-88d8cbcb7ba6" />

### 2. Prakiraan 5 Hari (5-Day Forecast)
* **Prediksi Harian:** Menampilkan prediksi cuaca untuk 5 hari ke depan.
* **Suhu Min/Maks:** Menghitung dan menampilkan suhu maksimum (▲) dan minimum (▼) harian, yang dihitung dari data 3-jam API.
<img width="1919" height="1085" alt="image" src="https://github.com/user-attachments/assets/541953e2-6b4e-4f33-b3d5-c2c5ebd0ddcc" />

### 3. Fungsionalitas Pencarian dan Favorit
* **Pencarian Kota:** Mengambil data cuaca untuk kota mana pun yang diminta.
<img width="1912" height="1035" alt="image" src="https://github.com/user-attachments/assets/943eb468-d66a-4b9f-a06f-22de659dede1" />
<img width="1899" height="1034" alt="image" src="https://github.com/user-attachments/assets/dc526e87-a48b-4582-90a1-21fefe9b5d43" />

* **Auto-complete:** Memberikan saran kota berdasarkan daftar favorit yang tersimpan saat pengguna mengetik.
<img width="1919" height="1026" alt="image" src="https://github.com/user-attachments/assets/8f3e1a61-be72-4d4b-8a4f-a1f5bafd94be" />

* **Simpan/Batalkan Favorit:** Menggunakan **Local Storage** untuk menyimpan kota. Tombol di *header* secara dinamis berubah menjadi **"Unfavorite"** dan berwarna merah ketika kota tersebut tersimpan.
<img width="1919" height="1042" alt="image" src="https://github.com/user-attachments/assets/51fdc6ff-efb7-4e06-bd68-bf2d62535457" />


### 4. Fitur Interaktif
* **Toggle Satuan:** Berpindah antara **Celsius (°C)** dan **Fahrenheit (°F)**.
<img width="1919" height="1044" alt="image" src="https://github.com/user-attachments/assets/a9bc1cc7-4b8d-4807-85a2-fc0c04c32ba3" />

* **Toggle Tema:** Berpindah antara **Dark Mode** dan **Light Mode** (*preferensi disimpan via Local Storage*).
<img width="1917" height="1045" alt="image" src="https://github.com/user-attachments/assets/55268ad9-67bf-41da-b730-3a5cff34e435" />

* **Manual Refresh:** Tombol untuk memperbarui semua data secara instan.
<img width="258" height="192" alt="image" src="https://github.com/user-attachments/assets/69648726-6473-4c07-9992-4289af36cb12" />

* **Indikator *Loading*:** Menampilkan indikator *loading* dan pesan *error* terstruktur.
<img width="1919" height="1036" alt="image" src="https://github.com/user-attachments/assets/e37bc2d7-9606-48bc-b1f3-0d932ac87566" />

---

## 🚀 Tumpukan Teknologi (Technology Stack)

* **HTML5:** Struktur aplikasi.
* **CSS3:** *Styling*, *CSS Variables* (untuk tema), Flexbox, dan Grid (untuk *layout* responsif dan visualisasi detail).
* **JavaScript (ES6+):** Logika inti, manipulasi DOM, dan pemrosesan data (termasuk algoritma Min/Max dan logika grafik).
* **Fetch API:** Digunakan secara eksklusif untuk komunikasi asinkron (AJAX) dengan *Web Service*.
* **Web Service:** OpenWeatherMap API.
* **Ikon:** Font Awesome.

---

## ⚙️ Setup dan Instalasi

### Prasyarat
1.  Browser web modern (Chrome, Firefox, Edge).
2.  *Local development server* (misalnya, ekstensi VS Code Live Server) disarankan.
3.  **API Key dari OpenWeatherMap.**

### Langkah-langkah Menjalankan Lokal
1.  **Clone *repository*:**
    ```bash
    git clone [https://repository.stiesia.ac.id/](https://repository.stiesia.ac.id/)
    cd weather-dashboard-app
    ```
2.  **Sisipkan API Key:** Buka `script.js` dan pastikan `API_KEY` telah diisi dengan kunci aktif Anda.
    *Contoh:* `const API_KEY = 'KUNCI_API_ANDA_DI_SINI';`
3.  **Jalankan:** Buka `index.html` di *browser* Anda melalui *local server*.

---
