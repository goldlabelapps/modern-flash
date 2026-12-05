#!/usr/bin/env bash
# ==============================================================================
# Modern Flash // Google Cloud VM Deployment Runner
# Target: wp-lab-live (34.16.50.74)
# Codified release command: pnpm run deploy / bash scripts/deploy.sh
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-all}"
SSH_KEY="${SSH_KEY:-${HOME}/.ssh/google_compute_engine}"
VM_HOST="${VM_HOST:-34.16.50.74}"
VM_USER="${VM_USER:-milky}"
SSH_TARGET="${VM_USER}@${VM_HOST}"
SSH_CMD="ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR"

echo "========================================================================"
echo "  🐺 WOLFPACK // MODERN FLASH VM DEPLOYMENT RUNNER"
echo "  Target:      ${TARGET}"
echo "  Target Host: ${SSH_TARGET}"
echo "========================================================================"

if [ ! -f "${SSH_KEY}" ]; then
  echo "[-] Error: SSH identity key not found at ${SSH_KEY}." >&2
  exit 1
fi

cd "${ROOT_DIR}"
if [ "${FLASH_COMPILED:-0}" != "1" ]; then
  echo "[1/4] Building modern-flash library and syncing standalone bundle..."
  bash scripts/sync-flash.sh
else
  echo "[1/4] Modern Flash already compiled by master deploy (FLASH_COMPILED=1); skipping duplicate compile..."
fi

if [ "${TARGET}" = "all" ] || [ "${TARGET}" = "studio" ]; then
  echo "[2/4] [Studio] Building Vite Studio static application..."
  pnpm run build:studio
  echo "[Studio] Setting remote directory permissions..."
  ${SSH_CMD} "${SSH_TARGET}" "sudo mkdir -p /var/www/modern-flash-studio && sudo chown -R ${VM_USER}:www-data /var/www/modern-flash-studio"
  echo "[Studio] Synchronising Vite Studio artifacts via rsync..."
  rsync -avz --delete --exclude 'womblator/mp4' -e "${SSH_CMD}" "${ROOT_DIR}/dist-studio/" "${SSH_TARGET}:/var/www/modern-flash-studio/"
  rsync -avz -e "${SSH_CMD}" "${ROOT_DIR}/public/womblator/mp4/" "${SSH_TARGET}:/var/www/modern-flash-studio/womblator/mp4/"
  echo "[Studio] Reloading Caddy edge server..."
  ${SSH_CMD} "${SSH_TARGET}" "sudo systemctl reload caddy"
fi

if [ "${TARGET}" = "all" ] || [ "${TARGET}" = "nextjs" ] || [ "${TARGET}" = "web" ]; then
  echo "[3/4] [Next.js] Compiling Next.js artifact..."
  pnpm --filter nextjs build
  echo "[Next.js] Setting remote directory permissions..."
  ${SSH_CMD} "${SSH_TARGET}" "sudo mkdir -p /var/www/modern-flash-nextjs && sudo chown -R ${VM_USER}:www-data /var/www/modern-flash-nextjs"
  echo "[Next.js] Synchronising artifacts and static assets via rsync..."
  rsync -avz --delete --exclude 'nextjs/public' --exclude 'nextjs/.next/static' -e "${SSH_CMD}" "${ROOT_DIR}/nextjs/.next/standalone/" "${SSH_TARGET}:/var/www/modern-flash-nextjs/"
  rsync -avz --delete -e "${SSH_CMD}" "${ROOT_DIR}/nextjs/.next/static/" "${SSH_TARGET}:/var/www/modern-flash-nextjs/nextjs/.next/static/"
  rsync -avz --delete -e "${SSH_CMD}" "${ROOT_DIR}/public/" "${SSH_TARGET}:/var/www/modern-flash-nextjs/nextjs/public/"
  echo "[Next.js] Restarting systemd service and verifying health..."
  ${SSH_CMD} "${SSH_TARGET}" "sudo systemctl restart modern-flash-nextjs && sleep 2 && sudo systemctl status modern-flash-nextjs --no-pager"
fi

echo "[4/4] Verifying endpoints..."
if [ "${TARGET}" = "all" ] || [ "${TARGET}" = "nextjs" ] || [ "${TARGET}" = "web" ]; then
  echo "  Verifying local port 3830 on VM..."
  ${SSH_CMD} "${SSH_TARGET}" "curl -I -s http://127.0.0.1:3830 | head -n 5"
  echo "  Verifying public Next.js HTTPS endpoint..."
  curl -I -s https://modern-flash.pro | head -n 5
fi

if [ "${TARGET}" = "all" ] || [ "${TARGET}" = "studio" ]; then
  echo "  Verifying Studio production endpoint..."
  curl -I -s --connect-timeout 5 https://studio.modern-flash.pro 2>/dev/null | head -n 5 || echo "  -> studio.modern-flash.pro awaiting DNS propagation (A record -> 34.16.50.74)"
fi

echo "========================================================================"
echo "  DEPLOYMENT COMPLETE."
echo "========================================================================"
