import type { CSSProperties } from 'react';

export interface ParsedCharToken {
  index: number;
  char: string;
  isSpace: boolean;
  style: CSSProperties;
  className?: string;
  /** Deterministic micro-offset in px for authentic typewriter baseline jitter */
  jitterY: number;
  /** Deterministic micro-rotation in degrees */
  jitterDeg: number;
  /** Deterministic ink opacity (0.85 - 0.98) */
  inkOpacity: number;
}

export interface ParsedLine {
  lineIndex: number;
  tokens: ParsedCharToken[];
}

const BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'LI',
  'SECTION',
  'HEADER',
]);

const IGNORED_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT']);

/**
 * Deterministic pseudo-random helper in [-1, 1] from an integer seed.
 */
function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function pickSafeInlineStyle(el: HTMLElement): CSSProperties {
  const out: CSSProperties = {};
  const s = el.style;
  if (s.color) out.color = s.color;
  if (s.fontSize) out.fontSize = s.fontSize;
  if (s.fontWeight) out.fontWeight = s.fontWeight;
  if (s.fontStyle) out.fontStyle = s.fontStyle;
  if (s.textDecoration) out.textDecoration = s.textDecoration;
  if (s.letterSpacing) out.letterSpacing = s.letterSpacing;
  return out;
}

function getTagStyle(tag: string, el?: HTMLElement): CSSProperties {
  const base: CSSProperties = el ? pickSafeInlineStyle(el) : {};
  switch (tag) {
    case 'STRONG':
    case 'B':
      return { ...base, fontWeight: 700 };
    case 'EM':
    case 'I':
      return { ...base, fontStyle: 'italic' };
    case 'U':
      return { ...base, textDecoration: 'underline' };
    case 'S':
    case 'DEL':
      return { ...base, textDecoration: 'line-through' };
    case 'SMALL':
      return { ...base, fontSize: '0.72em' };
    case 'H1':
      return { ...base, fontSize: '1.32em', fontWeight: 700 };
    case 'H2':
      return { ...base, fontSize: '1.14em', fontWeight: 700 };
    case 'H3':
      return { ...base, fontSize: '1.0em', fontWeight: 700 };
    case 'MARK':
      return { ...base, color: base.color || '#b91c1c' };
    default:
      return base;
  }
}

/**
 * Parses plain text or HTML markup into lines of individually animatable
 * character tokens while preserving line breaks and safe inline formatting.
 */
export function parseTypewriterMarkup(input: string): ParsedLine[] {
  const raw = (input ?? '').replace(/\r\n/g, '\n');
  const lines: ParsedLine[] = [{ lineIndex: 0, tokens: [] }];
  let globalIndex = 0;

  const pushNewLine = () => {
    lines.push({ lineIndex: lines.length, tokens: [] });
  };

  const pushChar = (char: string, style: CSSProperties, className?: string) => {
    if (char === '\n') {
      pushNewLine();
      return;
    }
    const jitterY = Number((seededUnit(globalIndex + 1) * 0.85).toFixed(2));
    const jitterDeg = Number((seededUnit(globalIndex + 101) * 0.55).toFixed(2));
    const inkOpacity = Number((0.91 + seededUnit(globalIndex + 211) * 0.07).toFixed(2));

    lines[lines.length - 1].tokens.push({
      index: globalIndex,
      char,
      isSpace: char === ' ' || char === '\u00A0' || char === '\t',
      style,
      className,
      jitterY,
      jitterDeg,
      inkOpacity,
    });
    globalIndex += 1;
  };

  const pushText = (text: string, style: CSSProperties, className?: string) => {
    // Collapse runs of whitespace/newlines from formatted HTML unless explicit \n
    for (const ch of text) {
      pushChar(ch, style, className);
    }
  };

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${raw}</div>`, 'text/html');
    const root = doc.body.firstElementChild;

    const walk = (node: Node, inheritedStyle: CSSProperties, inheritedClass?: string) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        pushText(text, inheritedStyle, inheritedClass);
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const el = node as HTMLElement;
      const tag = el.tagName.toUpperCase();

      if (IGNORED_TAGS.has(tag)) return;

      if (tag === 'BR') {
        pushNewLine();
        return;
      }

      const isBlock = BLOCK_TAGS.has(tag);
      const currentLine = lines[lines.length - 1];
      if (isBlock && currentLine.tokens.length > 0) {
        pushNewLine();
      }

      const nextStyle: CSSProperties = {
        ...inheritedStyle,
        ...getTagStyle(tag, el),
      };
      const elClass = el.getAttribute('class') || undefined;
      const nextClass = [inheritedClass, elClass].filter(Boolean).join(' ') || undefined;

      for (const child of Array.from(el.childNodes)) {
        walk(child, nextStyle, nextClass);
      }

      if (isBlock && lines[lines.length - 1].tokens.length > 0) {
        // Only break if there is more sibling content after this block
        if (el.nextSibling) {
          pushNewLine();
        }
      }
    };

    if (root) {
      for (const child of Array.from(root.childNodes)) {
        walk(child, {});
      }
    }
  } else {
    // Fallback for non-DOM environments
    const stripped = raw.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
    pushText(stripped, {});
  }

  // Remove trailing empty line only if input didn't explicitly end with a break
  // Keep at least one line
  if (lines.length > 1 && lines[lines.length - 1].tokens.length === 0) {
    lines.pop();
  }

  return lines;
}
