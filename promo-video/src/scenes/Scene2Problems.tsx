import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character } from '../components/Character';
import { FloatingShapes } from '../components/FloatingShapes';
import {
  IconCrossCircle,
  IconLightbulb,
  IconScooter,
  IconStopwatch,
} from '../components/Icons';
import { SubtitleBar } from '../components/SubtitleBar';
import type { SubtitleCue } from '../audioTimings';
import { BRAND, FONT_FAMILY, REELS_SAFE } from '../theme';

interface Props {
  subtitles: SubtitleCue[];
  beatFrames: number[];
  durationInFrames?: number;
}

const LOOP_NODES = [
  { id: 'P1', label: 'PARKIRAN 1', status: 'PENUH', x: 165, y: 118 },
  { id: 'P2', label: 'PARKIRAN 2', status: 'ANTRE', x: 760, y: 118 },
  { id: 'P3', label: 'BELAKANG', status: '0 SLOT', x: 462, y: 318 },
];

export const Scene2Problems: React.FC<Props> = ({
  subtitles,
  beatFrames,
  durationInFrames = 760,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const b0 = beatFrames[0] ?? Math.round(fps * 0.26);
  const b1 = beatFrames[1] ?? Math.round(fps * 2.1);
  const b2 = beatFrames[2] ?? Math.round(fps * 4.2);
  const cliffhangerStart = beatFrames[3] ?? Math.floor(durationInFrames * 0.54);
  const isCliffhanger = frame >= cliffhangerStart;

  const headerPop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const mapPop = spring({ frame: Math.max(0, frame - Math.round(fps * 0.24)), fps, config: { damping: 13, stiffness: 160 } });

  // Posisi motor bergerak mulus dari P1 -> P2 -> P3 mengikuti beat voiceover
  let dotX = LOOP_NODES[0].x;
  let dotY = LOOP_NODES[0].y;
  if (frame < b1) {
    const p = interpolate(frame, [b0 + Math.round(fps * 0.55), b1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    dotX = interpolate(p, [0, 1], [LOOP_NODES[0].x, LOOP_NODES[1].x]);
    dotY = interpolate(p, [0, 1], [LOOP_NODES[0].y, LOOP_NODES[1].y]);
  } else if (frame < b2) {
    const p = interpolate(frame, [b1 + Math.round(fps * 0.42), b2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    dotX = interpolate(p, [0, 1], [LOOP_NODES[1].x, LOOP_NODES[2].x]);
    dotY = interpolate(p, [0, 1], [LOOP_NODES[1].y, LOOP_NODES[2].y]);
  } else {
    const p = interpolate(frame, [b2 + Math.round(fps * 0.3), Math.max(b2 + Math.round(fps * 1.2), cliffhangerStart - Math.round(fps * 0.3))], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    dotX = interpolate(p, [0, 1], [LOOP_NODES[2].x, LOOP_NODES[0].x]);
    dotY = interpolate(p, [0, 1], [LOOP_NODES[2].y, LOOP_NODES[0].y]);
  }

  const stampTriggers = [
    b0 + Math.round(fps * 0.4),
    b1 + Math.round(fps * 0.25),
    b2 + Math.round(fps * 0.25),
  ];
  const nodeStamped = stampTriggers.map((trig) => frame >= trig);

  // Timer waktu terbuang 00:00 -> 14:58
  const wasteRatio = interpolate(frame, [b0, Math.max(b0 + fps, cliffhangerStart - Math.round(fps * 0.25))], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const totalWastedSec = Math.round(wasteRatio * 898);
  const wMin = String(Math.floor(totalWastedSec / 60)).padStart(2, '0');
  const wSec = String(totalWastedSec % 60).padStart(2, '0');

  // Beat 2B Cliffhanger
  const cliffLocal = Math.max(0, frame - cliffhangerStart);
  const cliffT = cliffLocal / fps;
  const cliffEnter = spring({ frame: cliffLocal, fps, config: { damping: 14, stiffness: 150 } });
  const qPulse = 1 + Math.sin(cliffT * 5.2) * 0.055;

  return (
    <AbsoluteFill
      style={{
        background: isCliffhanger
          ? `linear-gradient(160deg, #0D122C 0%, #1B2050 55%, ${BRAND.primaryDark} 100%)`
          : `linear-gradient(180deg, #FFE4E6 0%, #FFF7ED 52%, ${BRAND.canvas} 100%)`,
        fontFamily: FONT_FAMILY,
      }}
    >
      <FloatingShapes variant={isCliffhanger ? 'purple' : 'warm'} />

      {!isCliffhanger && (
        <>
          <div
            style={{
              position: 'absolute',
              top: REELS_SAFE.top,
              left: REELS_SAFE.horizontal,
              right: REELS_SAFE.horizontal,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              transform: `translateY(${interpolate(headerPop, [0, 1], [-24, 0])}px)`,
              opacity: headerPop,
            }}
          >
            <div
              style={{
                background: BRAND.white,
                border: `3px solid ${BRAND.coral}`,
                color: BRAND.coral,
                fontSize: 24,
                fontWeight: 900,
                padding: '8px 26px',
                borderRadius: 99,
                letterSpacing: 1,
                boxShadow: '0 8px 20px rgba(244, 63, 94, 0.12)',
              }}
            >
              REALITA TIAP HARI
            </div>
            <h2
              style={{
                margin: 0,
                fontSize: 60,
                fontWeight: 900,
                textAlign: 'center',
                color: BRAND.navy,
                lineHeight: 1.08,
                letterSpacing: -1.6,
              }}
            >
              Muter-muter
              <br />
              <span style={{ color: BRAND.coral }}>tanpa kepastian</span>
            </h2>
          </div>

          {/* Campus Mini-Map Card HD */}
          <div
            style={{
              position: 'absolute',
              top: 418,
              left: REELS_SAFE.horizontal,
              right: REELS_SAFE.horizontal,
              height: 430,
              background: BRAND.white,
              borderRadius: 34,
              border: '3px solid #F1D7DC',
              boxShadow: '0 24px 52px rgba(26, 32, 66, 0.12)',
              overflow: 'hidden',
              transform: `scale(${interpolate(mapPop, [0, 1], [0.93, 1])})`,
              opacity: mapPop,
            }}
          >
            <svg viewBox="0 0 952 430" width="100%" height="100%" shapeRendering="geometricPrecision" style={{ position: 'absolute', inset: 0 }}>
              <rect width="952" height="430" fill="#F2F8F5" />
              {/* Taman hijau kampus */}
              <rect x="28" y="28" width="170" height="374" rx="28" fill="#E3F2E9" />
              <rect x="754" y="28" width="170" height="374" rx="28" fill="#E3F2E9" />
              {/* Aspal jalur segitiga */}
              <polygon points="165,118 760,118 462,318" fill="none" stroke="#FFFFFF" strokeWidth="36" strokeLinejoin="round" />
              <polygon points="165,118 760,118 462,318" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="12 12" strokeLinejoin="round" opacity="0.55" />
              {/* Animated red dash */}
              <polygon
                points="165,118 760,118 462,318"
                fill="none"
                stroke={BRAND.coral}
                strokeWidth="5"
                strokeDasharray="16 14"
                strokeDashoffset={-t * 76}
                strokeLinejoin="round"
              />
              {/* Gedung kampus tengah */}
              <rect x="372" y="138" width="220" height="96" rx="22" fill="rgba(108,92,231,0.16)" />
              <rect x="366" y="130" width="220" height="96" rx="22" fill="#E7E2FF" stroke="#CFC6FA" strokeWidth="3" />
              <text x="476" y="186" textAnchor="middle" fill={BRAND.primaryDark} fontSize="22" fontWeight="900" letterSpacing="1">
                AREA KAMPUS
              </text>
            </svg>

            {/* 3 Node Parkiran dengan SVG Cross */}
            {LOOP_NODES.map((node, idx) => {
              const stamped = nodeStamped[idx];
              const trig = stampTriggers[idx];
              const stampPop = spring({
                frame: Math.max(0, frame - trig),
                fps,
                config: { damping: 9, stiffness: 220 },
              });
              const shake =
                stamped && frame < trig + Math.round(fps * 0.45)
                  ? Math.sin(t * 48) * 6
                  : 0;
              return (
                <div
                  key={node.id}
                  style={{
                    position: 'absolute',
                    left: node.x,
                    top: node.y,
                    transform: `translate(-50%, -50%) translateX(${shake}px)`,
                    background: stamped ? '#FFF5F6' : BRAND.white,
                    border: `3.5px solid ${stamped ? BRAND.coral : '#DDD9F2'}`,
                    borderRadius: 22,
                    padding: '12px 20px',
                    minWidth: 204,
                    textAlign: 'center',
                    boxShadow: stamped
                      ? '0 14px 28px rgba(244, 63, 94, 0.24)'
                      : '0 8px 20px rgba(26, 32, 66, 0.08)',
                    zIndex: 4,
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 900, color: BRAND.navy }}>
                    {node.label}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      background: stamped ? BRAND.coral : '#EEECF9',
                      color: stamped ? BRAND.white : BRAND.muted,
                      fontSize: 16,
                      fontWeight: 900,
                      padding: '5px 14px',
                      borderRadius: 99,
                      transform: `scale(${stamped ? Math.min(1.06, stampPop) : 1})`,
                    }}
                  >
                    {stamped && <IconCrossCircle size={17} color="#FFFFFF" />}
                    <span>{stamped ? node.status : 'Mencari...'}</span>
                  </div>
                </div>
              );
            })}

            {/* Ikon kendaraan vektor HD */}
            <div
              style={{
                position: 'absolute',
                left: dotX,
                top: dotY,
                transform: 'translate(-50%, -50%)',
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${BRAND.primaryLight}, ${BRAND.primaryDark})`,
                border: '4px solid #FFFFFF',
                boxShadow: '0 10px 24px rgba(108, 92, 231, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 6,
              }}
            >
              <IconScooter size={30} color="#FFFFFF" />
            </div>
          </div>

          {/* Baris Bawah 2 Kolom: Timer Waktu Terbuang + Maskot */}
          <div
            style={{
              position: 'absolute',
              top: 895,
              left: REELS_SAFE.horizontal,
              right: REELS_SAFE.horizontal,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div
              style={{
                flex: 1,
                background: BRAND.white,
                borderRadius: 30,
                padding: '26px 28px',
                border: `3px solid ${BRAND.peach}`,
                boxShadow: '0 20px 44px rgba(26, 32, 66, 0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 900, color: '#C2410C', letterSpacing: 0.5 }}>
                <IconStopwatch size={26} color="#C2410C" />
                <span>WAKTU TERBUANG</span>
              </div>
              <div
                style={{
                  fontSize: 70,
                  fontWeight: 900,
                  color: BRAND.coral,
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: -2,
                }}
              >
                {wMin}:{wSec}
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: BRAND.muted }}>
                menit habis cuma menebak
              </div>
              <div style={{ marginTop: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800, color: BRAND.navy, marginBottom: 6 }}>
                  <span>Tingkat Panik</span>
                  <span style={{ color: BRAND.coral }}>{Math.round(wasteRatio * 100)}%</span>
                </div>
                <div style={{ height: 14, borderRadius: 99, background: BRAND.coralBg, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${wasteRatio * 100}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: `linear-gradient(90deg, ${BRAND.peach}, ${BRAND.coral})`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ flexShrink: 0 }}>
              <Character mood={frame >= b1 + Math.round(fps * 0.6) ? 'stressed' : 'confused'} scale={0.78} />
            </div>
          </div>
        </>
      )}

      {isCliffhanger && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: `0 ${REELS_SAFE.horizontal}px`,
            paddingBottom: 200,
          }}
        >
          {/* Glow ambient belakang ? */}
          <div
            style={{
              position: 'absolute',
              top: 430,
              left: '50%',
              width: 560,
              height: 560,
              marginLeft: -280,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(142, 123, 255, 0.36) 0%, rgba(142, 123, 255, 0) 70%)',
              pointerEvents: 'none',
            }}
          />

          {[0, 1, 2].map((i) => {
            const cyc = ((cliffT + i * 0.8) % 2.4) / 2.4;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  top: 470,
                  left: '50%',
                  width: 480,
                  height: 480,
                  marginLeft: -240,
                  borderRadius: '50%',
                  border: '4px solid rgba(142, 123, 255, 0.55)',
                  transform: `scale(${interpolate(cyc, [0, 1], [0.45, 1.8])})`,
                  opacity: interpolate(cyc, [0, 0.25, 1], [0, 0.45, 0]),
                  pointerEvents: 'none',
                }}
              />
            );
          })}

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(16, 185, 129, 0.2)',
              border: `2.5px solid ${BRAND.mint}`,
              color: '#6EE7B7',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.5,
              padding: '12px 30px',
              borderRadius: 99,
              transform: `scale(${cliffEnter})`,
              marginBottom: 42,
            }}
          >
            <IconLightbulb size={28} color={BRAND.gold} />
            <span>BAYANGKAN...</span>
          </div>

          <div
            style={{
              width: 196,
              height: 196,
              borderRadius: 56,
              background: `linear-gradient(145deg, #A394FF 0%, ${BRAND.primary} 55%, ${BRAND.primaryDark} 100%)`,
              border: '5px solid rgba(255,255,255,0.48)',
              boxShadow: '0 0 70px rgba(142, 123, 255, 0.65), 0 24px 50px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 120,
              fontWeight: 900,
              color: BRAND.white,
              transform: `scale(${cliffEnter * qPulse})`,
              marginBottom: 52,
            }}
          >
            ?
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.15,
              textAlign: 'center',
              color: BRAND.white,
              letterSpacing: -1.6,
              transform: `translateY(${interpolate(cliffEnter, [0, 1], [32, 0])}px)`,
              opacity: cliffEnter,
            }}
          >
            Tahu slot parkir kosong
            <br />
            <span style={{ color: BRAND.gold, textShadow: '0 0 32px rgba(251, 191, 36, 0.55)' }}>
              SEBELUM sampai gerbang!
            </span>
          </h2>
        </AbsoluteFill>
      )}

      <SubtitleBar cues={subtitles} accentColor={isCliffhanger ? BRAND.gold : BRAND.peach} />
    </AbsoluteFill>
  );
};
