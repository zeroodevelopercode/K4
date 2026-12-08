#!/data/data/com.termux/files/usr/bin/bash
set -eu

# Run from the K4 project folder. This script prepares dependencies only.
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

if ! command -v pkg >/dev/null 2>&1; then
  echo "Error: Termux package manager 'pkg' was not found."
  echo "Open this script inside Termux on Android."
  exit 1
fi

echo "[1/3] Updating Termux packages..."
pkg update -y

echo "[2/3] Installing Node.js and Git..."
pkg install -y nodejs-lts git

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is still unavailable after installing Node.js."
  exit 1
fi

echo "[3/3] Installing game dependencies..."
npm install

echo
echo "K4 is ready."
echo "Start the game with: npm run dev"
echo "Then open: http://127.0.0.1:5173"
echo "Keep Termux running while you play. Press CTRL+C to stop the server."
