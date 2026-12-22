import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import {
  IconBellAlert,
  IconCoolFace,
  IconFlame,
  IconPollChart,
  IconSweatFace,
} from '../components/Icons';
import { SubtitleBar } from '../components/SubtitleBar';
import { TapCursor } from '../components/TapCursor';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  beatFrames: number[];
}

export const Scene1Hook: React.FC<Props> = ({ subtitles, beatFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tapFrame = Math.max(Math.round(fps * 1.4), (beatFrames[1] ?? Math.round(fps * 5.2)) - Math.round(fps * 0.4));

  const notifDrop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.12)), fps, config: { damping: 13, stiffness: 190 } });
  const titlePop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.4)), fps, config: { damping: 14, stiffness: 170 } });
  const pollPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.78)), fps, config: { damping: 13, stiffness: 165 } });
  const bottomPop = spring({ frame: Math.max(0, frame - Math.round(fps * 1.1)), fps, config: { damping: 14, stiffness: 150 } });

  const voteFill = spring({
    frame: Math.max(0, frame - tapFrame),
    fps,
    config: { damping: 15, stiffness: 90 },
  });
  const voted = frame >= tapFrame;
  const pct1 = Math.round(87 * Math.min(1, voteFill));
  const pct2 = Math.round(13 * Math.min(1, voteFill));
  const pressSpan = Math.max(2, Math.round(fps * 0.08));
  const opt1Press = interpolate(frame, [tapFrame - pressSpan, tapFrame + pressSpan, tapFrame + pressSpan * 3], [1, 0.96, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const elapsedSec = Math.floor(frame / fps);
  const remainingSec = Math.max(0, 299 - elapsedSec);
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #FFF7ED 0%, ${BRAND.canvas} 55%, #EDE9FE 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant="warm" />

      {/* Lockscreen Notification Banner */}
      <div
        style={{
          position: 'absolute',
          top: REELS_SAFE.top,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${interpolate(notifDrop, [0, 1], [-80, 0])}px)`,
          opacity: notifDrop,
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF9FA 100%)',
            border: `2.5px solid ${BRAND.coral}`,
            borderRadius: 26,
            padding: '13px 24px',
            boxShadow: '0 16px 36px rgba(244, 63, 94, 0.16), 0 4px 10px rgba(26, 32, 66, 0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            width: '100%',
            maxWidth: 840,
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 15,
              background: BRAND.coralBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IconBellAlert size={28} color={BRAND.coral} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: BRAND.coral, letterSpacing: 0.8 }}>
              PENGINGAT KULIAH • SEKARANG
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: BRAND.navy }}>
              Kelas segera dimulai!
            </div>
          </div>
          <div
            style={{
              background: `linear-gradient(135deg, ${BRAND.coral} 0%, #FB7185 100%)`,
              color: BRAND.white,
              fontSize: 26,
              fontWeight: 900,
              padding: '8px 18px',
              borderRadius: 14,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: 1,
              boxShadow: '0 8px 18px rgba(244, 63, 94, 0.3)',
            }}
          >
            {mm}:{ss}
          </div>
        </div>
      </div>

      {/* Headline */}
      <h1
        style={{
          position: 'absolute',
          top: 282,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          margin: 0,
          fontSize: 66,
          fontWeight: 900,
          lineHeight: 1.07,
          textAlign: 'center',
          color: BRAND.navy,
          letterSpacing: -1.8,
          transform: `translateY(${interpolate(titlePop, [0, 1], [28, 0])}px)`,
          opacity: titlePop,
        }}
      >
        Hampir telat kelas
        <br />
        <span style={{ color: BRAND.primary }}>cuma gara-gara parkir?</span>
      </h1>

      {/* Interactive Reels Poll Card */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          background: BRAND.white,
          borderRadius: 34,
          padding: '28px 30px 30px',
          border: `3px solid ${voted ? BRAND.coral : '#E4E1F5'}`,
          boxShadow: '0 26px 56px rgba(26, 32, 66, 0.12), 0 6px 16px rgba(26, 32, 66, 0.05)',
          transform: `scale(${interpolate(pollPop, [0, 1], [0.92, 1])})`,
          opacity: pollPop,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              background: BRAND.primarySoft,
              color: BRAND.primary,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: 1,
              padding: '7px 16px',
              borderRadius: 99,
            }}
          >
            <IconPollChart size={20} color={BRAND.primary} />
            <span>POLLING MAHASISWA</span>
          </div>
          <div style={{ fontSize: 19, fontWeight: 700, color: BRAND.muted }}>
            {voted ? '1.248 suara' : 'Pilih jawabanmu'}
          </div>
        </div>

        <div style={{ fontSize: 30, fontWeight: 900, color: BRAND.navy, lineHeight: 1.22 }}>
          Pernah muter-muter cari parkir sampai hampir telat?
        </div>

        {/* Option 1: SERING BANGET! -> 87% */}
        <div
          style={{
            position: 'relative',
            height: 84,
            borderRadius: 22,
            background: '#F5F4FB',
            border: `3px solid ${voted ? BRAND.coral : '#DDD9F2'}`,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            transform: `scale(${opt1Press})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${pct1}%`,
              background: `linear-gradient(90deg, ${BRAND.coral} 0%, #FB7185 100%)`,
              borderRadius: 18,
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.28)',
            }}
          />
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              fontSize: 28,
              fontWeight: 900,
              color: voted && pct1 > 28 ? BRAND.white : BRAND.navy,
            }}
          >
            <IconSweatFace size={38} />
            <span>SERING BANGET!</span>
          </span>
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              fontSize: 32,
              fontWeight: 900,
              color: BRAND.coral,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {voted ? `${pct1}%` : ''}
          </span>
        </div>

        {/* Option 2: Jarang sih -> 13% */}
        <div
          style={{
            position: 'relative',
            height: 76,
            borderRadius: 22,
            background: '#F5F4FB',
            border: '2.5px solid #E4E1F5',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${pct2}%`,
              background: '#CBD5E1',
              borderRadius: 18,
            }}
          />
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              fontSize: 26,
              fontWeight: 800,
              color: BRAND.muted,
            }}
          >
            <IconCoolFace size={34} />
            <span>Jarang sih</span>
          </span>
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              fontSize: 26,
              fontWeight: 900,
              color: BRAND.muted,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {voted ? `${pct2}%` : ''}
          </span>
        </div>
      </div>

      {/* Animated TapCursor menekan opsi 1 */}
      <TapCursor x={355} y={718} tapFrame={tapFrame} color={BRAND.coral} />

      {/* Baris Bawah Rapi: Karakter + Badge PENUH */}
      <div
        style={{
          position: 'absolute',
          top: 938,
          left: REELS_SAFE.horizontal,
          right: REELS_SAFE.horizontal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
          opacity: bottomPop,
          transform: `translateY(${interpolate(bottomPop, [0, 1], [32, 0])}px)`,
        }}
      >
        <Character mood="rushed" scale={0.82} />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              background: BRAND.white,
              border: `7px solid ${BRAND.coral}`,
              borderRadius: 28,
              padding: '20px 34px',
              boxShadow: '0 20px 42px rgba(244, 63, 94, 0.22)',
              textAlign: 'center',
              transform: 'rotate(4deg)',
            }}
          >
            <div style={{ fontSize: 52, fontWeight: 900, color: BRAND.coral, letterSpacing: 2, lineHeight: 1 }}>
              PENUH
            </div>
            <div style={{ fontSize: 23, fontWeight: 800, color: BRAND.muted, marginTop: 6 }}>
              0 SLOT TERSEDIA
            </div>
          </div>
          {voted && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 9,
                background: BRAND.navy,
                color: BRAND.gold,
                fontSize: 24,
                fontWeight: 900,
                padding: '10px 24px',
                borderRadius: 99,
                boxShadow: '0 14px 28px rgba(26, 32, 66, 0.24)',
                transform: `scale(${spring({ frame: Math.max(0, frame - tapFrame - Math.round(fps * 0.2)), fps, config: { damping: 10, stiffness: 200 } })})`,
              }}
            >
              <IconFlame size={24} />
              <span>Relate Banget!</span>
            </div>
          )}
        </div>
      </div>

      <SubtitleBar cues={subtitles} accentColor={BRAND.coral} />
    </AbsoluteFill>
  );
};
