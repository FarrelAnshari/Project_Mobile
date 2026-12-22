/**
 * AUTO-GENERATED oleh scripts/generate-vo.py — jangan edit manual kecuali perlu fine-tuning.
 * Voice: id-ID-ArdiNeural (FFmpeg Studio Mastered)
 */

export const FPS = 30;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export interface SubtitleCue {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface SceneTiming {
  id: 'scene1' | 'scene2' | 'scene3' | 'scene4' | 'scene5';
  audioFile: string;
  audioDelayFrames: number;
  audioDurationFrames: number;
  startFrame: number;
  durationInFrames: number;
  subtitles: SubtitleCue[];
}

export const BGM_AUTO_DETECTED = true;

export const SCENE_TIMINGS: SceneTiming[] = [
  {
    "id": "scene1",
    "audioFile": "audio/scene1.mp3",
    "audioDelayFrames": 8,
    "audioDurationFrames": 219,
    "startFrame": 0,
    "durationInFrames": 246,
    "subtitles": [
      {
        "text": "Kelas mulai lima menit lagi.",
        "startFrame": 8,
        "endFrame": 68
      },
      {
        "text": "Waktu Anda habis",
        "startFrame": 68,
        "endFrame": 93
      },
      {
        "text": "cuma buat cari parkir?",
        "startFrame": 93,
        "endFrame": 122
      },
      {
        "text": "Masalah itu harus selesai hari ini.",
        "startFrame": 122,
        "endFrame": 227
      }
    ]
  },
  {
    "id": "scene2",
    "audioFile": "audio/scene2.mp3",
    "audioDelayFrames": 8,
    "audioDurationFrames": 461,
    "startFrame": 246,
    "durationInFrames": 488,
    "subtitles": [
      {
        "text": "Setiap hari, pola yang sama terulang.",
        "startFrame": 8,
        "endFrame": 96
      },
      {
        "text": "Parkiran utama penuh.",
        "startFrame": 96,
        "endFrame": 136
      },
      {
        "text": "Pindah ke belakang, hasilnya sama.",
        "startFrame": 136,
        "endFrame": 194
      },
      {
        "text": "Tanpa info slot yang pasti,",
        "startFrame": 194,
        "endFrame": 232
      },
      {
        "text": "Anda cuma menebak & antre di gerbang,",
        "startFrame": 232,
        "endFrame": 277
      },
      {
        "text": "membuang waktu sebelum kelas dimulai.",
        "startFrame": 277,
        "endFrame": 469
      }
    ]
  },
  {
    "id": "scene3",
    "audioFile": "audio/scene3.mp3",
    "audioDelayFrames": 8,
    "audioDurationFrames": 357,
    "startFrame": 734,
    "durationInFrames": 384,
    "subtitles": [
      {
        "text": "Hentikan kebiasaan menebak.",
        "startFrame": 8,
        "endFrame": 86
      },
      {
        "text": "Kenalkan, PARKIN!",
        "startFrame": 86,
        "endFrame": 124
      },
      {
        "text": "Smart campus parking di ponsel Anda,",
        "startFrame": 124,
        "endFrame": 194
      },
      {
        "text": "beri kepastian slot sebelum tiba di gerbang.",
        "startFrame": 194,
        "endFrame": 365
      }
    ]
  },
  {
    "id": "scene4",
    "audioFile": "audio/scene4.mp3",
    "audioDelayFrames": 8,
    "audioDurationFrames": 869,
    "startFrame": 1118,
    "durationInFrames": 896,
    "subtitles": [
      {
        "text": "1. Pantau 5 area parkir sekaligus.",
        "startFrame": 8,
        "endFrame": 123
      },
      {
        "text": "Rekomendasi otomatis: PARKIRAN 2 lega!",
        "startFrame": 123,
        "endFrame": 235
      },
      {
        "text": "2. Peta Kampus GPS & geofencing.",
        "startFrame": 235,
        "endFrame": 315
      },
      {
        "text": "Deteksi posisi & area terdekatmu.",
        "startFrame": 315,
        "endFrame": 387
      },
      {
        "text": "3. Prediksi kepadatan per jam",
        "startFrame": 387,
        "endFrame": 442
      },
      {
        "text": "pilih waktu berangkat terbaik.",
        "startFrame": 442,
        "endFrame": 493
      },
      {
        "text": "Scan QR tiket langsung dari aplikasi.",
        "startFrame": 493,
        "endFrame": 548
      },
      {
        "text": "Cepat. Akurat. Selesai.",
        "startFrame": 548,
        "endFrame": 877
      }
    ]
  },
  {
    "id": "scene5",
    "audioFile": "audio/scene5.mp3",
    "audioDelayFrames": 8,
    "audioDurationFrames": 332,
    "startFrame": 2014,
    "durationInFrames": 359,
    "subtitles": [
      {
        "text": "Tidak ada lagi drama terlambat.",
        "startFrame": 8,
        "endFrame": 86
      },
      {
        "text": "Lebih cepat. Lebih pasti. Tanpa ribet.",
        "startFrame": 86,
        "endFrame": 159
      },
      {
        "text": "Gunakan PARKIN sekarang!",
        "startFrame": 159,
        "endFrame": 192
      },
      {
        "text": "Mulai hari kuliah dengan kendali penuh.",
        "startFrame": 192,
        "endFrame": 340
      }
    ]
  }
];

export const TOTAL_DURATION_FRAMES = 2373;
