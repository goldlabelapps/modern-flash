/// <reference types="vite/client" />
import simonLittleAvatar from './assets/avatars/simon_little.png';

/**
 * Supported square image formats for Timemachine avatars.
 */
export const AVATAR_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'] as const;

/**
 * Simon Little easter-egg avatar asset.
 */
export const SIMON_AVATAR: string = simonLittleAvatar;

/**
 * Available avatar asset URLs for Timemachine.
 */
export const TIMEMACHINE_AVATARS: string[] = [SIMON_AVATAR];

/**
 * Toggles the Simon Little easter-egg avatar on/off.
 */
export function pickRandomAvatar(current?: string | null): string | null {
  return current === SIMON_AVATAR ? null : SIMON_AVATAR;
}
