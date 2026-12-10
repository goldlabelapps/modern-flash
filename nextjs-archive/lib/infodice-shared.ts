export interface InfoDiceFaceConfig {
  id: string;
  face: 1 | 2 | 3 | 4 | 5 | 6;
  icon?: string;
  chipLabel: string;
  title: string;
  subtitle: string;
  body: string;
}

export interface InfoDiceConfig {
  appName: string;
  backgroundColor?: string;
  faces: readonly InfoDiceFaceConfig[];
}

export const INFODICE_COLLECTION = 'infodice';

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export const DEFAULT_INFODICE_CONFIG: InfoDiceConfig = {
  appName: 'InfoDice',
  faces: [
    {
      id: 'face-1',
      face: 1,
      chipLabel: 'ChipLabel1',
      title: 'Title1',
      subtitle: 'Subtitle1: Short summary for face 1.',
      body: 'Body1: Replace this copy with the main details for face 1.',
    },
    {
      id: 'face-2',
      face: 2,
      chipLabel: 'ChipLabel2',
      title: 'Title2',
      subtitle: 'Subtitle2: Short summary for face 2.',
      body: 'Body2: Replace this copy with the main details for face 2.',
    },
    {
      id: 'face-3',
      face: 3,
      chipLabel: 'ChipLabel3',
      title: 'Title3',
      subtitle: 'Subtitle3: Short summary for face 3.',
      body: 'Body3: Replace this copy with the main details for face 3.',
    },
    {
      id: 'face-4',
      face: 4,
      chipLabel: 'ChipLabel4',
      title: 'Title4',
      subtitle: 'Subtitle4: Short summary for face 4.',
      body: 'Body4: Replace this copy with the main details for face 4.',
    },
    {
      id: 'face-5',
      face: 5,
      chipLabel: 'ChipLabel5',
      title: 'Title5',
      subtitle: 'Subtitle5: Short summary for face 5.',
      body: 'Body5: Replace this copy with the main details for face 5.',
    },
    {
      id: 'face-6',
      face: 6,
      chipLabel: 'ChipLabel6',
      title: 'Title6',
      subtitle: 'Subtitle6: Short summary for face 6.',
      body: 'Body6: Replace this copy with the main details for face 6.',
    },
  ],
};

export function isValidVisitorId(value: unknown): value is string {
  return typeof value === 'string' && VISITOR_ID_REGEX.test(value);
}

function clampString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLen) return trimmed.slice(0, maxLen);
  return trimmed;
}

function isAllowedIconUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return false;
  return trimmed.startsWith('https://') || trimmed.startsWith('/');
}

/**
 * Validates and normalises a client-supplied InfoDiceConfig payload.
 * Returns null if the overall structure is invalid.
 */
export function sanitiseInfoDiceConfig(raw: unknown): InfoDiceConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const appName = clampString(obj.appName, 64);
  if (!appName) return null;

  let backgroundColor: string | undefined;
  if (obj.backgroundColor !== undefined && obj.backgroundColor !== null && obj.backgroundColor !== '') {
    const bg = clampString(obj.backgroundColor, 32);
    if (!bg) return null;
    backgroundColor = bg;
  }

  if (!Array.isArray(obj.faces) || obj.faces.length !== 6) return null;

  const faces: InfoDiceFaceConfig[] = [];
  const seenFaces = new Set<number>();

  for (const item of obj.faces) {
    if (!item || typeof item !== 'object') return null;
    const f = item as Record<string, unknown>;
    const faceNum = Number(f.face);
    if (!Number.isInteger(faceNum) || faceNum < 1 || faceNum > 6 || seenFaces.has(faceNum)) {
      return null;
    }
    seenFaces.add(faceNum);

    const chipLabel = clampString(f.chipLabel, 40);
    const title = clampString(f.title, 120);
    const subtitle = clampString(f.subtitle, 200);
    const body = clampString(f.body, 2000);

    if (chipLabel === null || title === null || subtitle === null || body === null) {
      return null;
    }

    const faceConfig: InfoDiceFaceConfig = {
      id: `face-${faceNum}`,
      face: faceNum as 1 | 2 | 3 | 4 | 5 | 6,
      chipLabel,
      title,
      subtitle,
      body,
    };

    if (isAllowedIconUrl(f.icon)) {
      faceConfig.icon = f.icon.trim();
    }

    faces.push(faceConfig);
  }

  faces.sort((a, b) => a.face - b.face);

  return {
    appName,
    ...(backgroundColor ? { backgroundColor } : {}),
    faces,
  };
}
