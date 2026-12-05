#!/usr/bin/env bash
# ==============================================================================
# Modern Flash // Compilation & Multi-Target Publishing Pipeline
# Compiles Flash movies (*.swf.ts), runtime player (<flash-player>), library,
# and WordPress bundle, then publishes artifacts across all local & sibling targets.
#
# Usage:
#   bash scripts/sync-flash.sh               # Compile all movies & publish everywhere
#   bash scripts/sync-flash.sh all           # Compile all movies & publish everywhere
#   bash scripts/sync-flash.sh goldlabel     # Compile Goldlabel movie & publish everywhere
#   bash scripts/sync-flash.sh --bundle-only # Fast WP sync: build:bundle + WP copy
# ==============================================================================
set -euo pipefail

FLASH_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TRILOGY_ROOT="$(cd "${FLASH_DIR}/.." && pwd)"
MOVIES_SRC_DIR="${FLASH_DIR}/src/player/movies"
WP_THEMES=(
  "mwp_baseline"
  "mwp_brutalist"
  "mwp_govmint"
)

BUNDLE_ONLY=false
MOVIE_TARGETS=()

for arg in "$@"; do
  case "$arg" in
    --bundle-only)
      BUNDLE_ONLY=true
      ;;
    --)
      ;;
    -*)
      echo "[-] Unknown option: ${arg}" >&2
      exit 1
      ;;
    *)
      normalised="$(printf '%s' "${arg}" | tr '[:upper:]' '[:lower:]' | sed -E 's/\.swf(\.ts)?$//')"
      MOVIE_TARGETS+=("${normalised}")
      ;;
  esac
done

# Discover all available compiled movie IDs
AVAILABLE_MOVIES=()
while IFS= read -r movie_file; do
  base="$(basename "${movie_file}" .swf.ts)"
  AVAILABLE_MOVIES+=("${base}")
done < <(find "${MOVIES_SRC_DIR}" -maxdepth 1 -name '*.swf.ts' | sort)

COMPILE_ALL=false
if [ "${#MOVIE_TARGETS[@]}" -eq 0 ]; then
  COMPILE_ALL=true
  SELECTED_MOVIES=("${AVAILABLE_MOVIES[@]}")
else
  SELECTED_MOVIES=()
  for target in "${MOVIE_TARGETS[@]}"; do
    if [ "${target}" = "all" ]; then
      COMPILE_ALL=true
      SELECTED_MOVIES=("${AVAILABLE_MOVIES[@]}")
      break
    fi
    if [ ! -f "${MOVIES_SRC_DIR}/${target}.swf.ts" ]; then
      echo "[-] Error: Unknown movie target '${target}'." >&2
      echo "    Available compiled movies: ${AVAILABLE_MOVIES[*]}" >&2
      exit 1
    fi
    SELECTED_MOVIES+=("${target}")
  done
fi

cd "${FLASH_DIR}"

if [ "${COMPILE_ALL}" = true ]; then
  echo "========================================================================"
  echo "  ⚡ MODERN FLASH // COMPILATION PIPELINE (TARGET: ALL MOVIES)"
  echo "  Movies: ${SELECTED_MOVIES[*]}"
  echo "========================================================================"
else
  echo "========================================================================"
  echo "  ⚡ MODERN FLASH // COMPILATION PIPELINE (TARGET: ${SELECTED_MOVIES[*]})"
  echo "========================================================================"
fi

if [ "${BUNDLE_ONLY}" = false ]; then
  echo "-> [1/4] Building modern-flash library (dist/index.js + types for Next.js :3830)..."
  pnpm run build:lib
else
  echo "-> [1/4] Skipping build:lib (--bundle-only mode)..."
fi

echo "-> [2/4] Building standalone WordPress Flash bundle (dist/flash-bundle.min.js)..."
pnpm run build:bundle

echo "-> [3/4] Building standalone Flash Player runtime (dist/flash-player*.js)..."
pnpm run build:player

echo "-> [4/4] Compiling standalone SWF movie module(s): ${SELECTED_MOVIES[*]}..."
node ./scripts/build-movies.mjs "${SELECTED_MOVIES[@]}"

SRC_BUNDLE="${FLASH_DIR}/dist/flash-bundle.min.js"
if [ ! -f "${SRC_BUNDLE}" ]; then
  echo "[-] Error: compiled bundle not found at ${SRC_BUNDLE}" >&2
  exit 1
fi
SRC_SHA="$(shasum -a 256 "${SRC_BUNDLE}" | awk '{print $1}')"

verify_sha256() {
  local src_file="$1"
  local dest_file="$2"
  local label="$3"
  local src_hash dest_hash bytes
  src_hash="$(shasum -a 256 "${src_file}" | awk '{print $1}')"
  dest_hash="$(shasum -a 256 "${dest_file}" | awk '{print $1}')"
  if [ "${src_hash}" != "${dest_hash}" ]; then
    echo "[-] Error: SHA-256 mismatch after copying ${label}." >&2
    exit 1
  fi
  bytes="$(wc -c < "${dest_file}" | tr -d ' ')"
  echo "[+] Verified ${label} (${bytes} bytes, sha256:${dest_hash:0:12})."
}

publish_movies_to_dir() {
  local dest_movies_dir="$1"
  local target_label="$2"
  mkdir -p "${dest_movies_dir}"
  for movie_id in "${SELECTED_MOVIES[@]}"; do
    for suffix in ".swf.js" ".swf.iife.js"; do
      local src_swf="${FLASH_DIR}/dist/movies/${movie_id}${suffix}"
      local dest_swf="${dest_movies_dir}/${movie_id}${suffix}"
      if [ -f "${src_swf}" ]; then
        cp "${src_swf}" "${dest_swf}"
        verify_sha256 "${src_swf}" "${dest_swf}" "${target_label}/movies/${movie_id}${suffix}"
      fi
    done
  done
}

write_flash_manifest() {
  local flash_root="$1"
  local label="$2"
  local manifest_path="${flash_root}/flash-manifest.json"
  node -e '
    const fs = require("fs");
    const path = require("path");
    const crypto = require("crypto");
    const root = process.argv[1];
    const manifest = {};
    const addFile = (relPath) => {
      const fullPath = path.join(root, relPath);
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const hash = crypto.createHash("sha256").update(fs.readFileSync(fullPath)).digest("hex").slice(0, 12);
        manifest[relPath] = hash;
      }
    };
    addFile("flash-player.js");
    addFile("flash-player.min.js");
    const moviesDir = path.join(root, "movies");
    if (fs.existsSync(moviesDir)) {
      for (const entry of fs.readdirSync(moviesDir).sort()) {
        if (entry.endsWith(".swf.js") || entry.endsWith(".swf.iife.js")) {
          addFile(`movies/${entry}`);
        }
      }
    }
    fs.writeFileSync(path.join(root, "flash-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  ' "${flash_root}"
  echo "[+] Wrote ${label}/flash-manifest.json."
}

# 1. Publish runtime & compiled movies to public/ (Studio :3800, dist-studio, test-player.html, Next.js :3830)
PUBLIC_DIR="${FLASH_DIR}/public"
cp "${FLASH_DIR}/dist/flash-player.js" "${PUBLIC_DIR}/flash-player.js"
cp "${FLASH_DIR}/dist/flash-player.min.js" "${PUBLIC_DIR}/flash-player.min.js"
publish_movies_to_dir "${PUBLIC_DIR}/movies" "public"
write_flash_manifest "${PUBLIC_DIR}" "public"

# 2. Clean legacy theme bundles to keep WordPress themes free of duplicated blobs
for THEME in "${WP_THEMES[@]}"; do
  LEGACY_BUNDLE="${TRILOGY_ROOT}/mwp/themes/${THEME}/assets/js/flash-bundle.min.js"
  if [ -f "${LEGACY_BUNDLE}" ]; then
    rm -f "${LEGACY_BUNDLE}"
    echo "[*] Purged legacy standalone bundle from ${THEME} (runtime provided by mwp-flash plugin)."
  fi
done

# 3. Publish to mwp-flash WordPress plugin (mwp/plugins/mwp-flash/dist/)
PLUGIN_DIR="${TRILOGY_ROOT}/mwp/plugins/mwp-flash"
if [ -d "${PLUGIN_DIR}" ]; then
  PLUGIN_DIST_DIR="${PLUGIN_DIR}/dist"
  mkdir -p "${PLUGIN_DIST_DIR}"
  PLUGIN_BUNDLE_DEST="${PLUGIN_DIST_DIR}/flash-bundle.min.js"
  cp "${SRC_BUNDLE}" "${PLUGIN_BUNDLE_DEST}"
  cp "${FLASH_DIR}/dist/flash-player.min.js" "${PLUGIN_DIST_DIR}/flash-player.min.js"
  cp "${FLASH_DIR}/dist/flash-player.js" "${PLUGIN_DIST_DIR}/flash-player.js"
  verify_sha256 "${SRC_BUNDLE}" "${PLUGIN_BUNDLE_DEST}" "mwp/plugins/mwp-flash/dist/flash-bundle.min.js"
  publish_movies_to_dir "${PLUGIN_DIST_DIR}/movies" "mwp/plugins/mwp-flash/dist"
else
  echo "[-] Error: WordPress plugin directory not found at ${PLUGIN_DIR}." >&2
  exit 1
fi

# 4. Publish standalone Flash Player runtime and compiled .swf.js movies to Goldlabel app(s)
GITHUB_ROOT="$(cd "${TRILOGY_ROOT}/.." && pwd)"
publish_goldlabel_target() {
  local app_public="$1"
  local label="$2"
  local flash_dir="${app_public}/flash"
  mkdir -p "${flash_dir}/movies"
  cp "${FLASH_DIR}/dist/flash-player.js" "${flash_dir}/flash-player.js"
  cp "${FLASH_DIR}/dist/flash-player.min.js" "${flash_dir}/flash-player.min.js"
  publish_movies_to_dir "${flash_dir}/movies" "${label}/flash"
  write_flash_manifest "${flash_dir}" "${label}/flash"
}

PUBLISHED_GOLDLABEL=false
if [ -n "${GOLDLABEL_FLASH_DIR:-}" ]; then
  mkdir -p "${GOLDLABEL_FLASH_DIR}/movies"
  cp "${FLASH_DIR}/dist/flash-player.js" "${GOLDLABEL_FLASH_DIR}/flash-player.js"
  cp "${FLASH_DIR}/dist/flash-player.min.js" "${GOLDLABEL_FLASH_DIR}/flash-player.min.js"
  publish_movies_to_dir "${GOLDLABEL_FLASH_DIR}/movies" "goldlabel-custom"
  write_flash_manifest "${GOLDLABEL_FLASH_DIR}" "goldlabel-custom"
  PUBLISHED_GOLDLABEL=true
else
  if [ -d "${TRILOGY_ROOT}/modern-nx/apps/goldlabel/public" ]; then
    publish_goldlabel_target "${TRILOGY_ROOT}/modern-nx/apps/goldlabel/public" "modern-nx/apps/goldlabel/public"
    PUBLISHED_GOLDLABEL=true
  fi
  if [ -d "${GITHUB_ROOT}/nx-private/apps/goldlabel/public" ]; then
    publish_goldlabel_target "${GITHUB_ROOT}/nx-private/apps/goldlabel/public" "nx-private/apps/goldlabel/public"
    PUBLISHED_GOLDLABEL=true
  fi
fi

if [ "${PUBLISHED_GOLDLABEL}" = false ]; then
  echo "[*] Skipping Goldlabel app SWF publish (no Goldlabel public directory found)."
fi
