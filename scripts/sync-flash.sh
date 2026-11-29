#!/usr/bin/env bash
# ==============================================================================
# Modern Flash // Multi-Target Build & WordPress Plugin Sync
# Compiles modern-flash library + standalone bundle and syncs flash-bundle.min.js
# into the modern-flash WordPress plugin (mwp/plugins/modern-flash).
# Themes consume the registered runtime directly from the plugin.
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

echo "-> Building standalone Flash Player runtime (dist/flash-player.min.js)..."
pnpm run build:player

echo "-> Building standalone compiled movies (dist/movies/ident.swf.js)..."
pnpm run build:movies

SRC_BUNDLE="${FLASH_DIR}/dist/flash-bundle.min.js"
if [ ! -f "${SRC_BUNDLE}" ]; then
  echo "[-] Error: compiled bundle not found at ${SRC_BUNDLE}" >&2
  exit 1
fi

SRC_SHA="$(shasum -a 256 "${SRC_BUNDLE}" | awk '{print $1}')"

# Clean legacy theme bundles to keep themes free of duplicated blobs
for THEME in "${WP_THEMES[@]}"; do
  LEGACY_BUNDLE="${TRILOGY_ROOT}/mwp/themes/${THEME}/assets/js/flash-bundle.min.js"
  if [ -f "${LEGACY_BUNDLE}" ]; then
    rm -f "${LEGACY_BUNDLE}"
    echo "[*] Purged legacy standalone bundle from ${THEME} (runtime provided by modern-flash plugin)."
  fi
done

PLUGIN_DIR="${TRILOGY_ROOT}/mwp/plugins/modern-flash"
if [ -d "${PLUGIN_DIR}" ]; then
  PLUGIN_DIST_DIR="${PLUGIN_DIR}/dist"
  mkdir -p "${PLUGIN_DIST_DIR}"
  PLUGIN_BUNDLE_DEST="${PLUGIN_DIST_DIR}/flash-bundle.min.js"
  cp "${SRC_BUNDLE}" "${PLUGIN_BUNDLE_DEST}"
  cp "${FLASH_DIR}/dist/flash-player.min.js" "${PLUGIN_DIST_DIR}/flash-player.min.js"
  cp "${FLASH_DIR}/dist/flash-player.js" "${PLUGIN_DIST_DIR}/flash-player.js"
  mkdir -p "${PLUGIN_DIST_DIR}/movies"
  cp -r "${FLASH_DIR}/dist/movies/"* "${PLUGIN_DIST_DIR}/movies/"
  PLUGIN_SHA="$(shasum -a 256 "${PLUGIN_BUNDLE_DEST}" | awk '{print $1}')"
  if [ "${SRC_SHA}" != "${PLUGIN_SHA}" ]; then
    echo "[-] Error: SHA-256 mismatch after copying flash-bundle.min.js to modern-flash plugin." >&2
    exit 1
  fi
  PLUGIN_BYTES="$(wc -c < "${PLUGIN_BUNDLE_DEST}" | tr -d ' ')"
  echo "[+] Synced flash-bundle.min.js to plugin modern-flash (${PLUGIN_BYTES} bytes, sha256:${PLUGIN_SHA:0:12})."
else
  echo "[-] Error: WordPress plugin directory not found at ${PLUGIN_DIR}." >&2
  exit 1
fi
