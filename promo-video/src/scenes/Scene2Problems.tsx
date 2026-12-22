import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig } from '../components/CameraRig';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SceneTiming } from '../timing';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  scene: SceneTiming;
}

export const Scene2Problems: React.FC<Props> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1At = scene.beats.pain1 ?? 40;
  const p2At = scene.beats.pain2 ?? 120;
  const p3At = scene.beats.pain3 ?? 200;
  const stressAt = scene.beats.stressPeak ?? Math.floor(scene.durationInFrames * 0.72);

  const painCards = [
    { icon: '❓', title: 'Tanpa Info Slot', desc: 'Tidak tahu parkiran yang kosong', color: BRAND.coral, bg: BRAND.coralBg, delay: p1At },
    { icon: '🗺️', title: 'Nebak-Nebak Lokasi', desc: 'Pindah-pindah tapi tetap penuh', color: BRAND.peach, bg: BRAND.peachBg, delay: p2At },
    { icon: '⏳', title: 'Antre & Buang Waktu', desc: 'Bensin habis sebelum masuk kelas', color: BRAND.primary, bg: BRAND.primarySoft, delay: p3At },
  ];

  const headerPop = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const zoom = interpolate(
    frame,
    [0, p2At, stressAt, scene.durationInFrames],
    [1.0, 1.02, 1.05, 1.03],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Micro screen-shake tipis di puncak stres
  const stressShake = frame >= stressAt && frame <= stressAt + 28 ? 3.2 : 0;

  // Putaran jarum jam berirama sesuai tick SFX (tiap ~34 frame)
  const tickStep = Math.floor(frame / 34);
  const minuteAngle = tickStep * 36 + interpolate(frame % 34, [0, 5], [0, 36], { extrapolateRight: 'clamp' });
  const hourAngle = frame * 1.4;
  const qFloat = Math.sin(frame * 0.14) * 12;

  const speechLevel = scene.speechEnvelope[frame] ?? 0;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #FFE4E6 0%, #FFF7ED 55%, ${BRAND.canvas} 100%)`,
        fontFamily: FONT_FAMILY,
        overflow: 'hidden',
      }}
    >
      <CameraRig zoom={zoom} shake={stressShake}>
        <FloatingShapes variant="warm" />

        {/* Header */}
        <div
          style={{
            position: 'absolute',
            top: REELS_SAFE.top,
            left: REELS_SAFE.horizontal,
            right: REELS_SAFE.horizontal,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            transform: `translateY(${interpolate(headerPop, [0, 1], [-22, 0])}px)`,
            opacity: headerPop,
          }}
        >
          <div
            style={{
              background: BRAND.white,
              border: `3px solid ${BRAND.coral}`,
              color: BRAND.coral,
              fontSize: 27,
              fontWeight: 900,
              padding: '9px 26px',
              borderRadius: 99,
            }}
          >
            MASALAH TIAP HARI
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: 64,
              fontWeight: 900,
              textAlign: 'center',
              color: BRAND.navy,
              lineHeight: 1.08,
              letterSpacing: -1.5,
            }}
          >
            Simpel, tapi
            <br />
            <span style={{ color: BRAND.coral }}>bikin emosi!</span>
          </h2>
        </div>

        {/* Jam berdetak berirama */}
        <div
          style={{
            position: 'absolute',
            top: 488,
            left: 92,
            width: 142,
            height: 142,
            borderRadius: '50%',
            background: BRAND.white,
            border: `9px solid ${BRAND.navy}`,
            boxShadow: '0 14px 28px rgba(26,32,66,0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg viewBox="0 0 120 120" width="114" height="114">
            <circle cx="60" cy="60" r="6" fill={BRAND.coral} />
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="20"
              stroke={BRAND.navy}
              strokeWidth="7"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle} 60 60)`}
            />
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="34"
              stroke={BRAND.coral}
              strokeWidth="8"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 60 60)`}
            />
          </svg>
        </div>

        <div
          style={{
            position: 'absolute',
            top: 480 + qFloat,
            right: 112,
            fontSize: 112,
            fontWeight: 900,
            color: BRAND.primary,
          }}
        >
          ?
        </div>

        {/* 3 Kartu Masalah muncul tepat bersama pop SFX */}
        <div
          style={{
            position: 'absolute',
            top: 648,
            left: REELS_SAFE.horizontal,
            right: REELS_SAFE.horizontal,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            zIndex: 5,
          }}
        >
          {painCards.map((item) => {
            const cardPop = spring({
              frame: Math.max(0, frame - item.delay),
              fps,
              config: { damping: 12, stiffness: 200 },
            });
            return (
              <div
                key={item.title}
                style={{
                  background: BRAND.white,
                  borderRadius: 26,
                  padding: '20px 26px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  border: `3px solid ${item.color}`,
                  boxShadow: '0 12px 26px rgba(26,32,66,0.09)',
                  transform: `translateX(${interpolate(cardPop, [0, 1], [-70, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.9, 1])})`,
                  opacity: cardPop,
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    background: item.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 38,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: BRAND.navy }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 23, fontWeight: 600, color: BRAND.muted, marginTop: 2 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Karakter pusing / stres */}
        <div
          style={{
            position: 'absolute',
            bottom: 430,
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <Character mood={frame >= stressAt ? 'stressed' : 'confused'} speechLevel={speechLevel} scale={0.94} />
        </div>
      </CameraRig>

      <SubtitleBar cues={scene.subtitles} accentColor={BRAND.peach} />
    </AbsoluteFill>
  );
};
