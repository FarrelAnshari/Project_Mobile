/**
 * Konfigurasi Audio & Background Music (BGM) — Parkin Promo Video.
 *
 * Volume 0.10 ≈ -20 dB (berada tepat di rentang -18 dB hingga -22 dB)
 * agar suara narasi Bahasa Indonesia tetap jernih dan dominan.
 *
 * Cara mengaktifkan BGM:
 *  1. Letakkan file musik instrumental di: promo-video/public/bgm.mp3
 *  2. Jalankan: python scripts/generate-vo.py --skip-tts
 *     (atau ubah forceEnable menjadi true di bawah ini).
 */

import { BGM_AUTO_DETECTED } from '../audioTimings';

export const BGM_CONFIG = {
  file: 'bgm.mp3',
  /** Volume linear (~ -20 dB). 0.08 = -22dB, 0.10 = -20dB, 0.125 = -18dB */
  volume: 0.1,
  fadeInFrames: 24,
  fadeOutFrames: 40,
  forceEnable: false,
  get enabled(): boolean {
    return this.forceEnable || BGM_AUTO_DETECTED;
  },
};
