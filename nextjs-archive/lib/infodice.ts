import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb, getAdminStorage } from './firebase-admin';
import {
  DEFAULT_INFODICE_CONFIG,
  INFODICE_COLLECTION,
  isValidVisitorId,
  sanitiseInfoDiceConfig,
  type InfoDiceConfig,
  type InfoDiceFaceConfig,
} from './infodice-shared';

export {
  DEFAULT_INFODICE_CONFIG,
  INFODICE_COLLECTION,
  isValidVisitorId,
  sanitiseInfoDiceConfig,
  type InfoDiceConfig,
  type InfoDiceFaceConfig,
};

/**
 * Fetches the Firestore document for a fingerprint visitorId, or creates it
 * seeded with DEFAULT_INFODICE_CONFIG if it does not yet exist.
 */
export async function getOrCreateInfoDice(visitorId: string): Promise<{
  id: string;
  config: InfoDiceConfig;
  isNew: boolean;
}> {
  const db = getAdminDb();
  if (!db) {
    throw new Error('Firebase Admin is not configured');
  }

  const docRef = db.collection(INFODICE_COLLECTION).doc(visitorId);
  const snap = await docRef.get();

  if (!snap.exists) {
    await docRef.set({
      ...DEFAULT_INFODICE_CONFIG,
      visitorId,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return {
      id: visitorId,
      config: DEFAULT_INFODICE_CONFIG,
      isNew: true,
    };
  }

  const data = snap.data();
  const parsed = sanitiseInfoDiceConfig(data);

  return {
    id: visitorId,
    config: parsed ?? DEFAULT_INFODICE_CONFIG,
    isNew: false,
  };
}

/**
 * Persists a validated InfoDiceConfig to Firestore for the given visitorId.
 */
export async function updateInfoDice(
  visitorId: string,
  config: InfoDiceConfig
): Promise<InfoDiceConfig> {
  const db = getAdminDb();
  if (!db) {
    throw new Error('Firebase Admin is not configured');
  }

  const docRef = db.collection(INFODICE_COLLECTION).doc(visitorId);
  const snap = await docRef.get();

  const payload: Record<string, unknown> = {
    appName: config.appName,
    faces: config.faces,
    visitorId,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (config.backgroundColor) {
    payload.backgroundColor = config.backgroundColor;
  } else {
    payload.backgroundColor = FieldValue.delete();
  }

  if (!snap.exists) {
    payload.createdAt = FieldValue.serverTimestamp();
  }

  await docRef.set(payload, { merge: true });
  return config;
}

/**
 * Deletes the InfoDice Firestore document and any uploaded face images in
 * Firebase Storage for the given visitorId.
 */
export async function deleteInfoDice(visitorId: string): Promise<void> {
  const db = getAdminDb();
  if (!db) {
    throw new Error('Firebase Admin is not configured');
  }

  const storage = getAdminStorage();
  if (storage) {
    try {
      await storage.bucket().deleteFiles({
        prefix: `${INFODICE_COLLECTION}/${visitorId}/`,
        force: true,
      });
    } catch (err) {
      console.warn('[deleteInfoDice] Storage cleanup warning:', err);
    }
  }

  await db.collection(INFODICE_COLLECTION).doc(visitorId).delete();
}
