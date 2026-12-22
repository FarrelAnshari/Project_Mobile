/**
 * AUTO-GENERATED oleh scripts/generate-vo.py — jangan edit manual kecuali perlu fine-tuning.
 * Voice: id-ID-ArdiNeural (Per-Segment Male Indonesian + FFmpeg Studio Mastered)
 */

export const FPS = 60;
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
  beatFrames: number[];
  subtitles: SubtitleCue[];
}

export const BGM_AUTO_DETECTED = true;

export const SCENE_TIMINGS: SceneTiming[] = [
  {
    "id": "scene1",
    "audioFile": "audio/scene1.mp3",
    "audioDelayFrames": 16,
    "audioDurationFrames": 472,
    "startFrame": 0,
    "durationInFrames": 526,
    "beatFrames": [
      16,
      322
    ],
    "subtitles": [
      {
        "text": "Jujur deh, pernah hampir telat kelas",
        "startFrame": 16,
        "endFrame": 182
      },
      {
        "text": "cuma gara-gara cari parkir?",
        "startFrame": 182,
        "endFrame": 308
      },
      {
        "text": "87% mahasiswa pasti pernah ngalamin ini!",
        "startFrame": 322,
        "endFrame": 488
      }
    ]
  },
  {
    "id": "scene2",
    "audioFile": "audio/scene2.mp3",
    "audioDelayFrames": 16,
    "audioDurationFrames": 706,
    "startFrame": 526,
    "durationInFrames": 760,
    "beatFrames": [
      16,
      124,
      250,
      406
    ],
    "subtitles": [
      {
        "text": "Datang ke Parkiran 1... PENUH!",
        "startFrame": 16,
        "endFrame": 114
      },
      {
        "text": "Geser ke belakang... ANTRE PANJANG!",
        "startFrame": 124,
        "endFrame": 238
      },
      {
        "text": "15 menit terbuang cuma buat menebak!",
        "startFrame": 250,
        "endFrame": 388
      },
      {
        "text": "Gimana kalau bisa tahu slot kosong...",
        "startFrame": 406,
        "endFrame": 578
      },
      {
        "text": "SEBELUM sampai gerbang kampus?",
        "startFrame": 578,
        "endFrame": 722
      }
    ]
  },
  {
    "id": "scene3",
    "audioFile": "audio/scene3.mp3",
    "audioDelayFrames": 16,
    "audioDurationFrames": 544,
    "startFrame": 1286,
    "durationInFrames": 598,
    "beatFrames": [
      16,
      248
    ],
    "subtitles": [
      {
        "text": "Ini dia jawabannya! Kenalkan, PARKIN!",
        "startFrame": 16,
        "endFrame": 232
      },
      {
        "text": "Smart campus parking di ponselmu:",
        "startFrame": 248,
        "endFrame": 384
      },
      {
        "text": "15 menit muter → 2 menit langsung parkir!",
        "startFrame": 384,
        "endFrame": 560
      }
    ]
  },
  {
    "id": "scene4",
    "audioFile": "audio/scene4.mp3",
    "audioDelayFrames": 16,
    "audioDurationFrames": 1492,
    "startFrame": 1884,
    "durationInFrames": 1546,
    "beatFrames": [
      16,
      326,
      558,
      734,
      958,
      1274
    ],
    "subtitles": [
      {
        "text": "1. Cek 5 area parkir secara real-time.",
        "startFrame": 16,
        "endFrame": 316
      },
      {
        "text": "Rekomendasi otomatis: PARKIRAN 2 lega!",
        "startFrame": 326,
        "endFrame": 542
      },
      {
        "text": "2. Peta Kampus GPS & Geofencing.",
        "startFrame": 558,
        "endFrame": 722
      },
      {
        "text": "Ikuti rute terdekat, cuma 85m darimu!",
        "startFrame": 734,
        "endFrame": 942
      },
      {
        "text": "3. Grafik prediksi kepadatan per jam,",
        "startFrame": 958,
        "endFrame": 1116
      },
      {
        "text": "pilih waktu berangkat paling aman.",
        "startFrame": 1116,
        "endFrame": 1260
      },
      {
        "text": "4. Scan QR tiket langsung di gerbang...",
        "startFrame": 1274,
        "endFrame": 1402
      },
      {
        "text": "Check-In Berhasil! Tanpa antre!",
        "startFrame": 1402,
        "endFrame": 1508
      }
    ]
  },
  {
    "id": "scene5",
    "audioFile": "audio/scene5.mp3",
    "audioDelayFrames": 16,
    "audioDurationFrames": 584,
    "startFrame": 3430,
    "durationInFrames": 638,
    "beatFrames": [
      16,
      170,
      374
    ],
    "subtitles": [
      {
        "text": "Nggak ada lagi drama telat kuliah!",
        "startFrame": 16,
        "endFrame": 158
      },
      {
        "text": "Lebih cepat. Lebih pasti. Anti ribet.",
        "startFrame": 170,
        "endFrame": 360
      },
      {
        "text": "Yuk, cobain PARKIN sekarang!",
        "startFrame": 374,
        "endFrame": 476
      },
      {
        "text": "Mulai hari kuliahmu tanpa stres!",
        "startFrame": 476,
        "endFrame": 600
      }
    ]
  }
];

export const TOTAL_DURATION_FRAMES = 4068;
