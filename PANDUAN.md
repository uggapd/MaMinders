# MaMinders • Manage & Reminders

**Web 0.6.0 alfa 1** · Developed By Ugga TM'25053

Mulai dari langkah 1 dan 2 untuk membuka MaMinders lewat alamat website di laptop dan HP. Kamu bisa mencoba mode lokal sebelum menyiapkan akun Google. ZIP ini berisi kode dan pengaturan web. APK Android yang lama tetap terpisah.

## 1. Unggah kode ke GitHub

1. Ekstrak ZIP di laptop. Buka folder sampai terlihat lima item di tabel ini.
2. Masuk ke [GitHub](https://github.com/new). Pilih akun pribadi, isi nama repository `maminders-web`, pilih **Private** dan aktifkan **Add README**. Klik **Create repository**.
3. Di halaman repository, klik **Add file → Upload files**. Seret kelima item sekaligus dari File Explorer ke browser. Pastikan jalur file yang ditampilkan dimulai langsung dengan `public/` dan `source/`. Hindari mengunggah ZIP atau folder pembungkusnya.
4. Tulis pesan `MaMinders web 0.6.0 alfa 1`, lalu klik **Commit changes** ke cabang utama. Buka `public` dan pastikan ada `index.html` dan `app.html`.

| Item | Kegunaan |
| --- | --- |
| `public/` | Situs yang akan disajikan Vercel, termasuk kedua HTML dan ikon |
| `source/` | Kode aplikasi yang dapat diedit serta pembaca PDF |
| `vercel.json` | Pengaturan publikasi situs statis |
| `firestore.rules` | Aturan akses data yang perlu dipasang di Firebase pada langkah 3 |
| `PANDUAN.md` | Petunjuk ini |

Jangan unggah cadangan pribadi, materi kuliah, kata sandi, token, kunci penandatanganan APK, atau kredensial server. Pengaturan Private berlaku untuk repository. Akses ke website ditentukan secara terpisah di Vercel.

## 2. Buat alamat website di Vercel

1. Buka [Vercel New Project](https://vercel.com/new). Hubungkan GitHub jika diminta. Pilih akses hanya ke repository `maminders-web` jika tersedia.
2. Di **Import Git Repository**, cari `maminders-web`, lalu pilih **Import**.
3. Pilih **Framework Preset → Other**. Biarkan **Root Directory** di `./`. Tidak perlu perintah build, instalasi, atau variabel lingkungan. Folder hasil `public` sudah diatur di `vercel.json`.
4. Pilih **Deploy**. Setelah status **Ready**, buka **Visit** dan catat domain Production yang benar-benar diberikan Vercel. Gunakan alamat yang sama di HP dan laptop agar konfigurasi konsisten.
5. Pilih **Buka MaMinders**. Coba tambah satu agenda dan to-do. Muat ulang. Jika keduanya masih ada, mode lokal berfungsi. Pada tahap ini tiap browser mempunyai data sendiri.
6. Pilih **Pengaturan → Warna aplikasi** untuk enam palet atau warna sendiri. Pilih **Atur** di beranda untuk menggeser kartu, mengatur visibilitas dan, pada layar lebar, memilih lebar kartu. Tombol semat di To-Do List menempatkan daftar di atas.
7. Jika browser menawarkan pemasangan, gunakan **Pasang aplikasi** atau opsi pemasangan di menu browser. Buka aplikasi sekali saat online agar halaman mode lokal bisa disimpan untuk akses offline. Pengingat web membutuhkan halaman yang aktif dan izin browser. Tetap gunakan alarm Android untuk jadwal penting saat browser ditutup.

Jika terjadi 404, periksa posisi `vercel.json` di tingkat teratas repository serta jalur `public/index.html`. Membuka HTML dengan klik ganda melalui `file://` tidak menjalankan seluruh fitur situs.

## 3. Aktifkan Google dan sinkronisasi setelah domain tersedia

Gunakan proyek Firebase baru khusus untuk uji MaMinders. Jangan menimpa aturan database proyek lain. Langkah ini memerlukan akses pemilik akun. Login Google dan Firestore langsung belum diuji di proyekmu.

1. Buka [Firebase Console](https://console.firebase.google.com/), pilih **Create a project**, lalu buat proyek MaMinders. Google Analytics bersifat opsional.
2. Daftarkan aplikasi **Web** dengan ikon `</>`. Isi nama panggilan `MaMinders Web`. Hosting tetap di Vercel. Temukan konfigurasi SDK web di **Project settings → General → Your apps**.
3. Buka **Authentication → Get started → Sign-in method**. Aktifkan **Google**, pilih email dukungan dan simpan.
4. Di **Authentication → Settings → Authorized domains**, tambahkan nama domain Production Vercel tanpa `https://`, jalur maupun garis miring. Jangan gunakan domain umum `vercel.app`.
5. Buat **Firestore Database** edisi Standard dengan ID `(default)`. Pilih lokasi yang sesuai, lalu mulai dengan **Production mode**. Di tab **Rules**, salin seluruh isi `firestore.rules` dari repository ke editor proyek baru dan pilih **Publish**. Vercel tidak menerbitkan aturan ini secara otomatis.
6. Sebelum mengisi konfigurasi web, gunakan simulator aturan Firebase untuk memeriksa bahwa pembacaan tanpa login dan pembacaan milik UID lain ditolak. Aturan hanya mengizinkan pembacaan dan penulisan dokumen pemilik yang masuk melalui Google. Setiap pengguna Google yang diizinkan proyek dapat membuka akun tersendiri. Periksa kuota dan pemakaian Firebase sebelum membagikan URL.
7. Di GitHub buka `public/firebase-config.json`, pilih ikon pensil, lalu ganti `{}` dengan empat nilai **konfigurasi SDK web** dari langkah 2. Gunakan format JSON berikut dengan nilai asli proyekmu. Biarkan `authDomain` memakai domain Firebase bawaan.

```json
{
  "apiKey": "NILAI_API_KEY_WEB",
  "appId": "NILAI_APP_ID_WEB",
  "projectId": "ID_PROYEK",
  "authDomain": "ID_PROYEK.firebaseapp.com"
}
```

8. File ini dapat dibaca pengunjung situs. Jangan isi dengan OAuth client secret, token atau service account. Simpan melalui **Commit changes**. Setelah deployment terbaru di Vercel berstatus **Ready**, muat ulang halaman awal saat online. Tombol **Masuk dengan Google** muncul bila konfigurasi dikenali dan SDK berhasil dimuat.

## 4. Periksa data di dua perangkat

1. Masuk dengan akun Google yang sama dari dua browser di domain Production. Untuk uji pertama gunakan data contoh.
2. Di laptop buat agenda dan to-do. Tutup formulir, pilih ikon awan **Akun & perangkat**, lalu **Sinkronkan sekarang**. Tunggu status **Tersinkron**. Lakukan sinkronisasi di HP.
3. Centang to-do di HP, lalu sinkronkan kedua perangkat. Periksa perubahan di laptop. Ubah tema dan sematkan daftar di satu perangkat. Perangkat lain seharusnya mempertahankan pengaturannya sendiri.
4. Pastikan akun Google lain tidak melihat data tadi. Jika akses ditolak, periksa akun, domain dan aturan. Jangan membuka akses database ke publik.
5. Jika tombol login belum tampil, cek file konfigurasi, koneksi, dan deployment aktif. Jika pop-up diblokir, izinkan pop-up untuk situs MaMinders.

| Data | Perilaku saat akun diaktifkan |
| --- | --- |
| Agenda, tautan, kelompok, profil pengingat dan to-do | Disiapkan untuk sinkronisasi Firestore. Batas data aplikasi per akun pada versi alfa ini 850.000 byte per dokumen, di luar berkas. |
| Pilihan warna, susunan beranda, visibilitas kartu, sematan to-do dan timer | Disimpan di browser masing-masing. Warna berlaku untuk semua sesi di profil browser dan domain yang sama. |
| Berkas Library, folder, lampiran dan posisi baca PDF | Tetap di perangkat. Integrasi Google Drive dan pengunduhan saat dibuka masih tahap berikutnya. |
| Sampah Library | Berkas yang tidak dipakai agenda dapat dipulihkan selama 30 hari sebelum dibersihkan ketika aplikasi berjalan. Lampiran yang masih dipakai agenda dipertahankan. |

Mode lokal dan akun Google mempunyai ruang data terpisah. Situs baru juga tidak otomatis membaca data dari domain lama atau APK. Untuk memindahkan data, buka ikon awan → **Cadangan & pemulihan → Unduh cadangan lengkap** di sumber. Pada tujuan gunakan **Buka cadangan**, periksa isinya, lalu gabungkan. Simpan file `.maminders` secara pribadi karena isinya tidak dilindungi kata sandi. Cadangkan sebelum berganti alamat, membersihkan data situs atau memperbarui aplikasi. Keluar dari akun tidak menghapus salinan lokal.

## Untuk pengembangan

- `public/index.html`, `public/tampilan.css` dan `public/masuk.js` mengatur halaman awal. `public/akun.js` menghubungkan Firebase Auth dan Firestore. Bagian ini bisa diedit langsung.
- Ubah beranda dan fitur di `source/ui/`. Jalankan `python source/ui/pack.py` dari root proyek dengan Python 3, atau `py -3 source/ui/pack.py` di Windows. Sertakan hasil `public/app.html` di commit. Skrip ini menghitung ulang hash kebijakan keamanan. Mengubah JavaScript langsung di HTML hasil rakitan dapat membuat browser menolak menjalankannya.
- Naikkan versi cache di `public/sw.js` saat memperbarui isi aplikasi. Untuk uji lokal, jalankan `python -m http.server 8080 --bind 127.0.0.1 --directory public`, lalu buka [situs lokal](http://127.0.0.1:8080/).
- Uji sinkronisasi di pengembangan menggunakan dua sesi browser dan penyimpanan akun simulasi. Lakukan pengujian nyata pada langkah 4 sebelum mengandalkan sinkronisasi. Hindari mengedit item yang sama di dua perangkat saat offline.

## Dokumentasi resmi

[GitHub • Membuat repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/quickstart-for-repositories) · [Mengunggah file](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Vercel • Pengaturan build](https://vercel.com/docs/builds/configure-a-build) · [Firebase untuk web](https://firebase.google.com/docs/web/setup?hl=id) · [Login Google](https://firebase.google.com/docs/auth/web/google-signin) · [Firestore](https://firebase.google.com/docs/firestore/quickstart?hl=id) · [Aturan akses](https://firebase.google.com/docs/firestore/security/get-started)
