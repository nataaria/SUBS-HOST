# SUBS HOST Backend v0.2.0

Backend MVP untuk SUBS HOST: Linux GTPS, satu akun dapat memiliki beberapa catatan server, billing bulanan masih berupa rancangan.

## Penting: batas kemampuan versi ini
Versi ini menyediakan API akun, paket, dan metadata server. Membuat server melalui API hanya membuat catatan database berstatus `not_provisioned`. Belum ada proses GTPS yang dijalankan, belum ada node hosting, belum ada file manager live, dan belum ada pembayaran. Jangan menjual akses hosting berdasarkan starter ini saja.

## Menjalankan dari Android
Cara termudah adalah memakai IDE cloud melalui browser (misalnya Replit) atau komputer yang memiliki Node.js. Di project:
1. Upload seluruh isi folder ini.
2. Buat PostgreSQL database.
3. Salin `.env.example` menjadi `.env`.
4. Isi `DATABASE_URL`.
5. Buat `SESSION_SECRET` acak minimal 32 karakter.
6. Jalankan SQL di `schema.sql` pada database.
7. Jalankan `npm install`.
8. Jalankan `npm start`.

Jika memakai layanan IDE cloud, masukkan environment variables melalui menu Secrets/Environment Variables, bukan menaruh `.env` di repository publik.

## Endpoint
- `GET /api/health`
- `POST /api/auth/register` body: `{ "email": "...", "password": "...", "displayName": "..." }`
- `POST /api/auth/login` body: `{ "email": "...", "password": "..." }`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/plans`
- `GET /api/servers`
- `POST /api/servers` body: `{ "name": "My GTPS", "runtime": "linux" }`
- `DELETE /api/servers/:id`

Auth memakai session cookie HttpOnly. Untuk browser, panggilan fetch harus memakai `credentials: "include"`.

## Pengujian cepat
Buka `/api/health`. Setelah membuat akun, coba `/api/auth/me`. Buat dua server dengan akun yang sama dan pastikan keduanya muncul di `GET /api/servers`. Coba akses ID server milik akun lain: API tidak boleh mengungkap atau menghapusnya.

## Sebelum production
Wajib menambahkan CSRF/origin protection yang sesuai deployment, email verification, password reset, audit log, admin role, payment webhook verification, backup dan restore database, serta node agent terisolasi. Jangan pernah memberi pelanggan akses shell host atau menjalankan command dari input pelanggan. Jalankan GTPS dalam container/VM terpisah dengan CPU/RAM/disk/network limits dan izin minimum. Uji keamanan sebelum menerima pembayaran.
