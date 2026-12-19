# Pembelajaran Sisi Klien

Aplikasi admin akademik berbasis React untuk mengelola data mahasiswa, dosen, mata kuliah, kelas, dan KRS. Dibuat bertahap sebagai latihan mata kuliah pemrograman sisi klien. Data diambil dari REST API tiruan memakai json-server, jadi tidak perlu backend sungguhan.

## Fitur

- Login dan registrasi. Mahasiswa mendaftar dengan NIM yang sudah ada di data mahasiswa, satu NIM hanya untuk satu akun.
- Tiga role (admin, dosen, mahasiswa). Setiap akun punya daftar permission per menu dan per aksi (`page`, `read`, `create`, `update`, `delete`). Halaman Users, Dosen, Mata Kuliah, Kelas, dan KRS dijaga oleh permission `page`, dan akun tanpa izin melihat halaman 403.
- CRUD untuk Mahasiswa, Dosen, Mata Kuliah, Kelas, KRS, dan Users, dengan modal form dan konfirmasi hapus.
- Paginasi, pencarian (dengan debounce 400 ms), filter, dan pengurutan dijalankan di sisi server lewat parameter json-server.
- Halaman detail mahasiswa.
- Data di-cache dan disegarkan otomatis dengan React Query setelah tambah, ubah, atau hapus.

Dashboard masih berupa halaman sambutan sederhana.

## Teknologi

React 19, Vite, React Router, TanStack React Query, Axios, Tailwind CSS 4, React Hot Toast, SweetAlert2, json-server.

## Struktur folder

```text
src/
├── Pages/
│   ├── Auth/        Login, Register
│   ├── Admin/       Dashboard, Mahasiswa, Dosen, Matakuliah, Kelas, Krs, Users
│   └── Error/       Halaman 404
├── Utils/
│   ├── Apis/        Pemanggilan endpoint per entitas
│   ├── Hooks/       Hook React Query per entitas, usePagination, useDebounce
│   ├── Contexts/    AuthContext
│   ├── Constants/   Role dan permission
│   └── Helpers/     Paginasi, toast, SweetAlert
db/                  Data awal per entitas (JSON) dan seed.cjs
merge-json.cjs       Menggabungkan db/*.json menjadi db.json
```

## Menjalankan

Butuh Node.js dan npm.

```bash
git clone https://github.com/Rafllyyy/Pembelajaran-Sisi-Klien.git
cd Pembelajaran-Sisi-Klien
npm install
npm install -D json-server@0.17.4
```

`json-server` belum tercatat di `package.json`, jadi pasang sendiri. Pakai versi 0.17.x karena paginasi membaca header `x-total-count`, yang tidak dikirim oleh versi 1.x.

Jalankan API tiruan di terminal pertama:

```bash
npm run serve
```

Perintah ini membuat `db.json` dari folder `db/` lalu menjalankan json-server di `http://localhost:3001`. Setiap kali dijalankan, `db.json` dibuat ulang, jadi perubahan data dari sesi sebelumnya hilang. Untuk mengubah data awal, edit file di folder `db/`.

Jalankan aplikasi di terminal kedua:

```bash
npm run dev
```

Buka alamat yang ditampilkan Vite, lalu masuk dengan akun admin dari data awal: `admin@mail.com` dengan kata sandi `123456`. Akun lain ada di `db/user.json`.

## Catatan

Proyek ini untuk belajar. Kata sandi disimpan sebagai teks biasa di `db/user.json`, dan pengecekan login serta permission dilakukan di sisi klien. Jangan dipakai apa adanya untuk aplikasi sungguhan.