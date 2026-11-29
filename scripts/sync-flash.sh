#!/usr/bin/env bash
# ==============================================================================
# Modern Flash // Multi-Target Build & WordPress Bundle Sync
# Compiles modern-flash library + standalone bundle and syncs flash-bundle.min.js
# into target modern-wordpress themes (mwp_baseline, mwp_brutalist, and mwp_govmint).
#
# Usage:
#   bash scripts/sync-flash.sh               # Full sync: build:lib + build:bundle + WP copy
#   bash scripts/sync-flash.sh --bundle-only # Fast WP sync: build:bundle + WP copy
# ==============================================================================
set -euo pipefail

FLASH_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TRILOGY_ROOT="$(cd "${FLASH_DIR}/.." && pwd)"
WP_THEMES=(
  "mwp_baseline"
  "mwp_brutalist"
  "mwp_govmint"
)

BUNDLE_ONLY=false
for arg in "$@"; do
  case "$arg" in
    --bundle-only)
      BUNDLE_ONLY=true
      ;;
  esac
done

cd "${FLASH_DIR}"

if [ "${BUNDLE_ONLY}" = false ]; then
  echo "-> [1/3] Building modern-flash library (dist/index.js + types for Next.js :3830)..."
  pnpm run build:lib
else
  echo "-> [1/2] Skipping build:lib (--bundle-only mode)..."
fi

echo "-> Building standalone Flash bundle (dist/flash-bundle.min.js)..."
pnpm run build:bundle

SRC_BUNDLE="${FLASH_DIR}/dist/flash-bundle.min.js"
if [ ! -f "${SRC_BUNDLE}" ]; then
  echo "[-] Error: compiled bundle not found at ${SRC_BUNDLE}" >&2
  exit 1
fi

SRC_SHA="$(shasum -a 256 "${SRC_BUNDLE}" | awk '{print $1}')"

for THEME in "${WP_THEMES[@]}"; do
  THEME_DIR="${TRILOGY_ROOT}/modern-wordpress/wp-content/themes/${THEME}"
  if [ -d "${THEME_DIR}" ]; then
    WP_DEST_DIR="${THEME_DIR}/assets/js"
    mkdir -p "${WP_DEST_DIR}"
    WP_BUNDLE_DEST="${WP_DEST_DIR}/flash-bundle.min.js"
    cp "${SRC_BUNDLE}" "${WP_BUNDLE_DEST}"
    DST_SHA="$(shasum -a 256 "${WP_BUNDLE_DEST}" | awk '{print $1}')"
    if [ "${SRC_SHA}" != "${DST_SHA}" ]; then
      echo "[-] Error: SHA-256 mismatch after copying flash-bundle.min.js to ${THEME}." >&2
      exit 1
    fi
    BUNDLE_BYTES="$(wc -c < "${WP_BUNDLE_DEST}" | tr -d ' ')"
    echo "[+] Synced flash-bundle.min.js to ${THEME} (${BUNDLE_BYTES} bytes, sha256:${DST_SHA:0:12})."
  else
    echo "[!] Warning: WordPress theme target directory not found at ${THEME_DIR}; skipping ${THEME} sync."
  fi
done
