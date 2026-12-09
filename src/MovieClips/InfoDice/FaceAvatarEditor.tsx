import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FC,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export interface FaceAvatarEditorProps {
  file: File;
  faceNumber: 1 | 2 | 3 | 4 | 5 | 6;
  isUploading?: boolean;
  onCancel: () => void;
  onConfirm: (croppedPngFile: File) => Promise<void> | void;
}

const OUTPUT_SIZE = 512;

const BLOCKED_SVG_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'link',
  'meta',
]);

/**
 * Strips scripts, event handlers, foreignObject, and unsafe URLs from an SVG string,
 * and ensures explicit width/height/xmlns so it rasterises reliably at 512x512.
 */
export function sanitiseSvg(rawSvg: string): string | null {
  if (typeof DOMParser === 'undefined' || typeof XMLSerializer === 'undefined') {
    return null;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  const root = doc.documentElement;
  if (parserError || !root || root.tagName.toLowerCase() !== 'svg') {
    return null;
  }

  const walk = (el: Element) => {
    const children = Array.from(el.children);
    for (const child of children) {
      if (BLOCKED_SVG_TAGS.has(child.tagName.toLowerCase())) {
        child.remove();
        continue;
      }
      walk(child);
    }

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (
        (name === 'href' || name === 'xlink:href' || name === 'src') &&
        (val.startsWith('javascript:') || val.startsWith('data:text/html'))
      ) {
        el.removeAttribute(attr.name);
      }
    }
  };

  walk(root);

  if (!root.getAttribute('xmlns')) {
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  if (!root.getAttribute('width') || !root.getAttribute('height')) {
    const vb = root.getAttribute('viewBox')?.trim().split(/[\s,]+/);
    const vbW = vb && vb.length === 4 ? Number(vb[2]) : NaN;
    const vbH = vb && vb.length === 4 ? Number(vb[3]) : NaN;
    if (!root.getAttribute('width')) {
      root.setAttribute('width', Number.isFinite(vbW) && vbW > 0 ? String(vbW) : String(OUTPUT_SIZE));
    }
    if (!root.getAttribute('height')) {
      root.setAttribute('height', Number.isFinite(vbH) && vbH > 0 ? String(vbH) : String(OUTPUT_SIZE));
    }
  }

  return new XMLSerializer().serializeToString(root);
}

function isSvgFile(file: File): boolean {
  return (
    file.type === 'image/svg+xml' ||
    file.name.toLowerCase().endsWith('.svg')
  );
}

export const FaceAvatarEditor: FC<FaceAvatarEditorProps> = ({
  file,
  faceNumber,
  isUploading = false,
  onCancel,
  onConfirm,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [imageReady, setImageReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    setImageReady(false);
    setLoadError(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    imgRef.current = null;

    async function loadImage() {
      try {
        if (isSvgFile(file)) {
          const text = await file.text();
          const clean = sanitiseSvg(text);
          if (!clean) {
            throw new Error('Invalid or unsafe SVG file.');
          }
          objectUrl = URL.createObjectURL(
            new Blob([clean], { type: 'image/svg+xml;charset=utf-8' }),
          );
        } else {
          objectUrl = URL.createObjectURL(file);
        }

        if (cancelled) return;

        const img = new Image();
        img.onload = () => {
          if (cancelled) return;
          imgRef.current = img;
          setImageReady(true);
        };
        img.onerror = () => {
          if (cancelled) return;
          setLoadError('Could not decode this image file.');
        };
        img.src = objectUrl;
      } catch (err) {
        if (!cancelled) {
          setLoadError((err as Error).message || 'Failed to load image.');
        }
      }
    }

    void loadImage();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  const drawPreview = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const natW = img.naturalWidth || OUTPUT_SIZE;
    const natH = img.naturalHeight || OUTPUT_SIZE;
    // Cover-fit into 512x512 square (scales up smaller images automatically)
    const baseScale = Math.max(OUTPUT_SIZE / natW, OUTPUT_SIZE / natH);
    const scale = baseScale * zoom;
    const drawW = natW * scale;
    const drawH = natH * scale;

    const maxPanX = Math.max(0, (drawW - OUTPUT_SIZE) / 2);
    const maxPanY = Math.max(0, (drawH - OUTPUT_SIZE) / 2);
    const clampedX = Math.max(-maxPanX, Math.min(maxPanX, offset.x));
    const clampedY = Math.max(-maxPanY, Math.min(maxPanY, offset.y));

    ctx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      (OUTPUT_SIZE - drawW) / 2 + clampedX,
      (OUTPUT_SIZE - drawH) / 2 + clampedY,
      drawW,
      drawH,
    );
  }, [offset.x, offset.y, zoom]);

  useEffect(() => {
    if (imageReady) {
      drawPreview();
    }
  }, [imageReady, drawPreview]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!imageReady || isUploading) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ratio = rect.width > 0 ? OUTPUT_SIZE / rect.width : 1;
    const dx = (e.clientX - dragRef.current.startX) * ratio;
    const dy = (e.clientY - dragRef.current.startY) * ratio;
    setOffset({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleConfirm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageReady || isUploading) return;
    drawPreview();
    let mimeType = 'image/webp';
    let ext = 'webp';
    let blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.85),
    );
    if (!blob) {
      mimeType = 'image/png';
      ext = 'png';
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
      );
    }
    if (!blob) {
      setLoadError('Failed to render 512px image.');
      return;
    }
    const outputFile = new File([blob], `face-${faceNumber}.${ext}`, {
      type: mimeType,
    });
    await onConfirm(outputFile);
  };

  return (
    <div
      role="dialog"
      aria-label={`Create square face ${faceNumber} image`}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        borderRadius: '14px',
        backgroundColor: '#FFFFFF',
        color: '#0F172A',
        padding: 'clamp(14px, 2.6vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
          Dice Face {faceNumber} Preview (512 × 512)
        </div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
          Drag to frame and zoom into a square
        </div>
      </div>

      {/* Dice face preview frame */}
      <div
        style={{
          width: 'clamp(164px, 34vh, 210px)',
          height: 'clamp(164px, 34vh, 210px)',
          padding: 0,
          overflow: 'hidden',
          borderRadius: '16px',
          backgroundColor: 'transparent',
          border: '2px solid rgba(15, 23, 42, 0.16)',
          boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {loadError ? (
          <div
            style={{
              fontSize: '12px',
              color: '#DC2626',
              textAlign: 'center',
              padding: '8px',
            }}
          >
            {loadError}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={OUTPUT_SIZE}
            height={OUTPUT_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              width: '100%',
              height: '100%',
              cursor: imageReady ? 'grab' : 'wait',
              touchAction: 'none',
              backgroundColor: 'transparent',
            }}
          />
        )}
      </div>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
          maxWidth: '220px',
          fontSize: '12px',
          color: '#475569',
          fontWeight: 600,
        }}
      >
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          disabled={!imageReady || isUploading}
          onChange={(e) => setZoom(Number(e.target.value))}
          style={{ flex: 1, accentColor: '#15868F' }}
        />
      </label>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          disabled={!imageReady || Boolean(loadError) || isUploading}
          onClick={() => void handleConfirm()}
          style={{
            padding: '7px 14px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor:
              imageReady && !loadError && !isUploading ? '#15868F' : '#CBD5E1',
            color:
              imageReady && !loadError && !isUploading ? '#FFFFFF' : '#64748B',
            fontSize: '13px',
            fontWeight: 600,
            cursor:
              imageReady && !loadError && !isUploading ? 'pointer' : 'not-allowed',
          }}
        >
          {isUploading ? 'Saving...' : 'Save 512px Face'}
        </button>
        <button
          type="button"
          disabled={isUploading}
          onClick={onCancel}
          style={{
            padding: '7px 12px',
            borderRadius: '8px',
            border: '1px solid rgba(15, 23, 42, 0.16)',
            backgroundColor: '#F8FAFC',
            color: '#475569',
            fontSize: '13px',
            fontWeight: 600,
            cursor: isUploading ? 'not-allowed' : 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
