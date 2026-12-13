# Memperbarui MaMinders Web 0.7.0-alpha.4

## GitHub dan Vercel

1. Simpan cadangan di tiap perangkat yang menyimpan file unik melalui ikon awan, **Cadangan & pemulihan**, lalu **Unduh cadangan lengkap**. File cadangan mengandung data pribadi. Simpan di luar repositori.
2. Buat cabang baru dari versi yang sedang digunakan. Ekstrak ZIP GitHub. Salin folder **public** dan **source** beserta panduan ini ke tingkat yang sama dengan folder lama. Gabungkan isinya. Hindari menghapus folder lama atau membuat lapisan public/public.
3. Pertahankan **public/firebase-config.json**, **vercel.json**, dan aturan Firestore yang sudah aktif. Arsip pembaruan sengaja tidak menyertakan ketiganya. Periksa perubahan lokal milikmu sebelum commit. Jangan unggah google-services.json, kunci penandatanganan, akun layanan, atau cadangan .maminders.
4. Uji dahulu pada alamat yang diizinkan Firebase. Jika memakai Vercel dengan direktori keluaran public, tidak perlu membangun ulang JavaScript. File public/app.html sudah jadi. Setelah memeriksa perbedaan, gabungkan ke cabang produksi dan tunggu deployment berhasil. Tutup tab atau PWA lama, buka kembali lalu muat ulang. Jangan hapus data situs karena dokumen lokal bisa hilang.
5. Periksa bahwa menu Library memiliki tab Perangkat, Drive Saya, dan Drive Akademik Ugga. Jika masih versi lama, cek cabang deployment dan alamat situs. Untuk membatalkan perubahan web, kembalikan commit atau deployment sebelumnya. File dan izin di Drive dikelola secara terpisah.

## Hubungkan Google

- Gunakan proyek Google Cloud yang sama dengan Firebase Android dan web. Di Firebase Authentication, periksa Google sebagai penyedia login dan nama host situs di Authorized domains. Jika ini instalasi baru, isi public/firebase-config.json dari konfigurasi web Firebase dengan apiKey, appId, authDomain dan projectId. Pakai authDomain bawaan projectId.firebaseapp.com. Gunakan HTTPS atau localhost.
- Siapkan Firestore. Aplikasi mengakses dokumen accounts/{uid}/maminders/agenda dengan kolom state dan revision. Lihat contoh aturan di ZIP pengembangan. Pertahankan batas akses setiap pengguna ke dokumennya sendiri. Tinjau aturan lain sebelum menggabungkan perubahan.
- [Aktifkan Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com) pada proyek yang benar. Di Google Auth Platform, periksa Branding, Audience dan Data Access. Untuk akun pribadi, gunakan audiens External. Saat berstatus Testing, tambahkan alamat akun yang akan menguji aplikasi ke Test users. Tambahkan cakupan https://www.googleapis.com/auth/drive.file. Akun login dan akun yang dipilih saat memberi izin harus sama. Izinkan pop-up untuk situs MaMinders ketika menghubungkan Drive.
- APK menggunakan dialog akun Google di Android. Login akun dan izin Drive adalah dua tahap. Kode ini tidak mengaktifkan layanan Google di konsol secara otomatis.

## Uji dua perangkat

1. Di HP, masuk dengan Google, buka Library → Drive Saya → Hubungkan Google Drive. Unggah PDF contoh kecil. Periksa berkas tersebut di folder MaMinders pada Google Drive.
2. Di web yang sudah diperbarui, masuk dengan akun sama. Hubungkan Drive di Library dan tekan Perbarui. Buka PDF. Cek salinan melalui Perangkat → Offline. Menghapus salinan lokal tidak menghapus sumber Drive.
3. Data lokal lama tidak berpindah otomatis. Jika berada di profil Google yang sama, pilih menu tiga titik pada file atau folder → Salin ke Drive. Bila di profil lokal, ekspor cadangan di profil asal dan buka di profil Google lewat Cadangan & pemulihan, atau unggah ulang file asli. Impor cadangan dapat ikut menggabungkan agenda dan to-do. Periksa isi sebelum menyalin lagi.
4. Buat ruang percobaan tanpa data pribadi. Aktifkan tautan baca, uji dengan jendela privat, cabut izin, lalu periksa lagi. Jika masih terbuka, periksa izin induk dan izin langsung pengguna di Google Drive.
5. Jika berkas tidak terlihat, periksa akun aktif, tab tujuan, cakupan izin, jaringan dan sisa kuota. Perbarui tampilan setelah perubahan di perangkat lain. Aplikasi hanya menampilkan item bertanda MaMinders yang dapat diakses akun lewat Drive API. File lain dibuka melalui Google Drive.

## Referensi

- [Login Google Android dengan Firebase](https://firebase.google.com/docs/auth/android/google-signin)
- [Izin OAuth dan pengguna pengujian](https://developers.google.com/workspace/guides/configure-oauth-consent)
- [Izin per file](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Berbagi dan izin](https://developers.google.com/workspace/drive/api/guides/manage-sharing)
- [Serah terima kepemilikan](https://developers.google.com/workspace/drive/api/guides/transfer-file)
