# K4 Pixel World

Game 2D pixel-art berbasis React, Vite, dan Canvas.

## Menjalankan di Termux (Android)

1. Install aplikasi **Termux** dari F-Droid atau sumber resmi Termux.
2. Buka Termux, lalu jalankan:

```bash
pkg update -y && pkg upgrade -y
pkg install -y git nodejs-lts
git clone https://github.com/zeroodevelopercode/K4.git
cd K4
bash termux-install.sh
```

Setelah instalasi selesai, jalankan game:

```bash
npm run dev
```

Buka alamat ini di browser Android:

```
http://127.0.0.1:5173
```

Biarkan Termux tetap berjalan selama game dibuka. Untuk menghentikan server, tekan `CTRL + C`.

### Jika ingin dibuka dari perangkat lain di jaringan Wi-Fi yang sama

```bash
npm run dev -- --host 0.0.0.0
```

Lalu buka alamat IP lokal HP dengan port `5173` dari perangkat lain.

## Menjalankan di komputer

```bash
npm install
npm run dev
```

## Build produksi

```bash
npm run build
npm run preview
```

## Kontrol

- WASD atau tombol panah untuk bergerak
- Shift untuk berlari
- D-pad di layar untuk perangkat sentuh

## Catatan

Skrip Termux memasang dependency project melalui npm. Node.js dan Git dipasang melalui package manager Termux.
