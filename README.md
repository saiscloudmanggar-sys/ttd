# TTD PDF V3.36
## Aplikasi Tanda Tangan Digital Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy

Aplikasi berbasis HTML dan JavaScript untuk menambahkan tanda tangan digital pada dokumen PDF melalui browser tanpa instalasi software tambahan.

## Fitur Utama

### 1. Manajemen Akun dan Keamanan
- Login menggunakan email dan PIN.
- Registrasi atau pengaturan PIN baru.
- Verifikasi email menggunakan kode OTP.
- Pemilihan identitas penandatangan dari database.
- Identitas penandatangan dimuat otomatis setelah login berhasil.

### 2. Pembuatan Tanda Tangan
- Membuat tanda tangan langsung melalui area kanvas browser.
- Pilihan warna tinta:
  - Hitam
  - Biru Tua 1
  - Biru Tua 2
  - Emas
  - Emas Tua
  - Putih
  - Putih Abu
- Pilihan gaya pena:
  - Pulpen
  - Tinta
- Crop otomatis area tanda tangan.
- Menghasilkan gambar tanda tangan dalam format PNG.

### 3. Pengolahan Dokumen PDF
- Membuka dokumen PDF dari komputer.
- Mendukung dokumen PDF multi halaman.
- Menempelkan tanda tangan pada halaman PDF.
- Mengatur posisi tanda tangan dengan menggeser.
- Mengubah ukuran tanda tangan.
- Memproses dan mengunduh hasil PDF secara otomatis.
- Format nama file hasil:
  `nama_file_asli_ttd.pdf`

### 4. Identitas Penandatangan
Setiap dokumen yang diproses mencantumkan informasi penandatangan, meliputi:
- Nama penandatangan.
- Instansi.
- Jabatan.
- Nomor pegawai.
- Tanggal dan waktu penandatanganan.

### 5. QR Code dan Verifikasi Dokumen
- Membuat QR Code unik untuk setiap dokumen.
- QR Code disematkan pada dokumen PDF hasil tanda tangan.
- Setiap dokumen memiliki ID registrasi tersendiri.
- Data dokumen didaftarkan pada database sistem.
- Pemindaian QR Code mengarahkan pengguna ke halaman verifikasi resmi RTQ.
- Memeriksa status registrasi dokumen.
- Menampilkan informasi dokumen dan identitas penandatangan.
- Memudahkan pemeriksaan keaslian pencatatan dokumen melalui sistem verifikasi.

## Cara Penggunaan

### 1. Pengaturan PIN
- Masukkan email yang telah terdaftar.
- Klik **Atur PIN**.
- Minta kode OTP melalui email.
- Masukkan kode OTP.
- Buat dan konfirmasi PIN baru.
- Klik **Daftarkan PIN**.

### 2. Login
- Masukkan email dan PIN.
- Klik **Masuk**.
- Setelah login berhasil, pilih identitas penandatangan yang tersedia.
- Klik **Gunakan Identitas Ini**.

### 3. Membuat Tanda Tangan
- Pilih warna tinta.
- Pilih jenis pena.
- Buat tanda tangan pada area yang tersedia.
- Klik **Buat PNG TTD**.

### 4. Membuka Dokumen PDF
- Klik **Pilih File PDF**.
- Pilih dokumen PDF yang akan ditandatangani.

### 5. Menempelkan Tanda Tangan
- Klik dua kali pada posisi tanda tangan yang diinginkan.
- Geser tanda tangan untuk mengatur posisinya.
- Tarik sudut kanan bawah untuk mengubah ukurannya.

### 6. Menyimpan Dokumen
- Klik **Simpan PDF**.
- Tunggu hingga proses pembuatan dan registrasi dokumen selesai.
- Dokumen PDF hasil tanda tangan akan otomatis diunduh.
- QR Code verifikasi disertakan pada dokumen.

### 7. Memeriksa Dokumen
- Buka aplikasi pemindai QR Code pada ponsel.
- Pindai QR Code yang tercantum pada dokumen.
- Halaman verifikasi resmi RTQ akan terbuka.
- Periksa informasi dokumen dan identitas penandatangan yang ditampilkan.

## Teknologi yang Digunakan

- HTML5
- CSS3
- JavaScript
- PDF.js
- PDF-Lib
- Google Apps Script
- Google Sheets
- Google Drive
- SHA-256 untuk pemeriksaan integritas file PDF.

## Catatan Penggunaan

- Pembuatan dan pengolahan tanda tangan PDF dilakukan melalui browser.
- Koneksi internet diperlukan untuk autentikasi, OTP, registrasi dokumen, penyimpanan, dan verifikasi QR Code.
- Data identitas dan registrasi dokumen dikelola melalui sistem backend Google Apps Script dan Google Sheets.
- Verifikasi QR Code dilakukan melalui halaman resmi Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy.
- Disarankan menggunakan Google Chrome atau Microsoft Edge.

## Versi

**TTD PDF V3.36**

## Pembaruan V3.36
- Pemisahan file HTML, CSS, dan JavaScript.
- Peningkatan proses penyimpanan dokumen.
- Penambahan registrasi dokumen dan QR Code verifikasi.
- Integrasi pemeriksaan hash SHA-256.
- Penambahan notifikasi proses pembuatan dokumen.
- Perbaikan pemuatan PDF berulang dari file yang sama.
