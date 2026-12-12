# Cara Kerja Tim

Setiap `git push origin main` langsung men-deploy ke **psikara.vercel.app**, jadi semua orang bisa melihat hasilnya. Karena itu, ikuti alur di bawah.

## Pertama kali

1. Clone repo, lalu `npm install`.
2. Minta file `.env.local` ke Zaza lewat chat pribadi. Isinya `DATABASE_URL` (branch **dev**), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, dan `GOOGLE_AI_API_KEY`.
3. Untuk localhost, `BETTER_AUTH_URL` dan `NEXT_PUBLIC_APP_URL` diisi `http://localhost:3000`.
4. Aktifkan pengaman push (sekali saja): `git config core.hooksPath .githooks`
5. Jalankan `npm run dev` lalu buka `http://localhost:3000`.

Di Windows PowerShell, kalau `npm` diblokir, pakai `npm.cmd` atau buka Git Bash.

## Alur setiap perubahan

```bash
git pull origin main        # selalu dulu, sebelum mengubah apa pun
# ... ubah kode, tes di localhost ...
git status                  # cek file yang ikut
git add -A
git commit -m "pesan singkat"
git pull origin main        # tarik lagi kalau ada perubahan orang lain
git push origin main        # build otomatis jalan dulu; gagal = push batal
```

Kalau muncul **conflict**, jangan dipaksa (`--force`). Kabari tim.

## Aturan penting

- **Jangan commit rahasia.** `.env.local`, API key, token, dan connection string tidak boleh masuk Git. Repo ini **publik**, dan riwayat commit ikut terbaca siapa pun.
- **Perubahan tabel database** (`src/lib/db/schema.ts`) lewat Zaza. `db:push` ke production hanya dilakukan Zaza. Kalau kamu mencoba di lokal, pastikan `DATABASE_URL` mengarah ke branch **dev**.
- **Jangan push saat ada demo atau penilaian.** Beri tahu dulu di grup.
- **Sebelum pameran**, tentukan versi stabil dan bekukan. Setelah itu tidak ada yang push ke `main`.
- **Data pengguna bersifat sensitif** (mood, jurnal, isi chat). Jangan membuka, menyalin, atau membagikannya. Pakai akun tes di branch dev.
- **Kalau tidak sengaja menaruh rahasia di commit**, kabari Zaza segera. Kuncinya harus dibuat ulang. Menghapus file saja tidak cukup.
- Jangan memakai `git push --no-verify` kecuali darurat.

## Kalau ada yang rusak di production

1. Buka Vercel, tab **Deployments**.
2. Pilih deploy sebelumnya yang masih baik, lalu **Promote to Production**.
3. Baru perbaiki masalahnya.

## Pembagian tugas

| Bagian | Penanggung jawab |
|---|---|
| Backend, database, deploy | Zaza |
| Frontend dan tampilan | |
| Konten artikel dan screening | |
