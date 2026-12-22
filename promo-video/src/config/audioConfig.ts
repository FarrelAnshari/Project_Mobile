/**
 * Konfigurasi Audio & Background Music (BGM) — Parkin Promo Video (60 FPS).
 *
 * Volume 0.13 ≈ -18 dB agar groove upbeat 112 BPM terasa hidup & tidak membosankan
 * sembari menjaga voiceover pria Bahasa Indonesia tetap jernih dan dominan.
 */

import { BGM_AUTO_DETECTED } from '../audioTimings';

export const BGM_CONFIG = {
  file: 'bgm.mp3',
  /** Volume linear (~ -18 dB). */
  volume: 0.13,
  fadeInFrames: 40,
  fadeOutFrames: 72,
  forceEnable: false,
  get enabled(): boolean {
    return this.forceEnable || BGM_AUTO_DETECTED;
  },
};
