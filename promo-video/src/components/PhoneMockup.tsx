import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND, FONT_FAMILY } from '../theme';
import {
  IconBattery,
  IconChart,
  IconCheckCircle,
  IconHome,
  IconLightbulb,
  IconMap,
  IconQrScan,
  IconSignal,
  IconStar,
  IconWifi,
} from './Icons';

export type PhoneScreenMode = 'dashboard' | 'map' | 'prediction' | 'qr';

interface PhoneMockupProps {
  mode: PhoneScreenMode;
  modeLocalFrame: number;
  modeDurationFrames: number;
}

const PARKING_AREAS = [
  { id: '1', name: 'PARKIRAN 1', avail: 28, occ: 72, color: BRAND.peach, bg: BRAND.peachBg, x: 24, y: 24 },
  { id: '2', name: 'PARKIRAN 2', avail: 45, occ: 44, color: BRAND.mint, bg: BRAND.mintBg, x: 22, y: 50 },
  { id: '3', name: 'PARKIRAN 3', avail: 2, occ: 98, color: BRAND.coral, bg: BRAND.coralBg, x: 52, y: 74 },
  { id: '4', name: 'PARKIRAN 4', avail: 62, occ: 48, color: BRAND.mint, bg: BRAND.mintBg, x: 74, y: 26 },
  { id: '5', name: 'PARKIRAN 5', avail: 14, occ: 80, color: BRAND.peach, bg: BRAND.peachBg, x: 80, y: 50 },
];

const PREDICTION_BARS = [
  { time: '07', val: 42 },
  { time: '09', val: 86 },
  { time: '11', val: 94 },
  { time: '13', val: 68 },
  { time: '15', val: 54 },
  { time: '17', val: 38 },
];

const StatusBar: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const fg = dark ? '#FFFFFF' : '#FFFFFF';
  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: 26,
        right: 22,
        height: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 25,
        color: fg,
        fontSize: 13,
        fontWeight: 800,
        letterSpacing: 0.2,
      }}
    >
      <span>09:41</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <IconSignal size={14} color={fg} />
        <IconWifi size={14} color={fg} />
        <IconBattery size={22} color={fg} />
      </div>
    </div>
  );
};

const BottomTabBar: React.FC<{ active: PhoneScreenMode }> = ({ active }) => {
  const tabs: { key: PhoneScreenMode; label: string }[] = [
    { key: 'dashboard', label: 'Beranda' },
    { key: 'map', label: 'Peta' },
    { key: 'prediction', label: 'Prediksi' },
    { key: 'qr', label: 'Scan QR' },
  ];
  return (
    <div
      style={{
        height: 62,
        background: '#FFFFFF',
        borderTop: '1px solid #E9E6F5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingBottom: 6,
        boxShadow: '0 -6px 18px rgba(26, 32, 66, 0.05)',
        flexShrink: 0,
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        const c = isActive ? BRAND.primary : '#94A3B8';
        return (
          <div
            key={tab.key}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              minWidth: 68,
            }}
          >
            {tab.key === 'dashboard' && <IconHome size={20} color={c} />}
            {tab.key === 'map' && <IconMap size={20} color={c} />}
            {tab.key === 'prediction' && <IconChart size={20} color={c} />}
            {tab.key === 'qr' && <IconQrScan size={20} color={c} />}
            <span
              style={{
                fontSize: 10.5,
                fontWeight: isActive ? 800 : 600,
                color: c,
              }}
            >
              {tab.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Mockup Smartphone HD dengan Titanium/Obsidian frame, Status Bar 09:41,
 * Dynamic Island, Bottom Tab Bar 4-tab, nol emoji sistem, & animasi 60fps.
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  mode,
  modeLocalFrame,
  modeDurationFrames,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const localT = modeLocalFrame / fps;

  const enter = spring({
    frame: modeLocalFrame,
    fps,
    config: { damping: 16, stiffness: 185 },
  });

  // Dashboard gauge & count-up
  const gaugeProgress = spring({
    frame: Math.max(0, modeLocalFrame - Math.round(fps * 0.12)),
    fps,
    config: { damping: 15, stiffness: 90 },
  });
  const gaugePct = Math.round(44 * Math.min(1, gaugeProgress));
  const availSlots = Math.round(45 * Math.min(1, gaugeProgress));
  const gaugeRadius = 27;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - (44 / 100) * Math.min(1, gaugeProgress));
  const livePulse = 0.5 + 0.5 * Math.sin(t * 7.5);

  // Map countdown distance 120m -> 85m
  const distMeters = Math.round(
    interpolate(modeLocalFrame, [0, Math.max(30, modeDurationFrames * 0.65)], [120, 85], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // QR scan check-in at ~0.8s into beat
  const checkInFrame = Math.round(fps * 0.8);
  const checkedIn = mode === 'qr' && modeLocalFrame >= checkInFrame;
  const checkLocal = Math.max(0, modeLocalFrame - checkInFrame);

  return (
    <div
      style={{
        width: 524,
        height: 924,
        borderRadius: 70,
        background: 'linear-gradient(145deg, #3A426B 0%, #1B203D 28%, #0E1126 70%, #2A3154 100%)',
        padding: 4,
        boxShadow:
          '0 42px 90px rgba(20, 24, 56, 0.34), 0 12px 28px rgba(20, 24, 56, 0.18), inset 0 1px 1px rgba(255,255,255,0.28)',
        position: 'relative',
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Tombol volume & power metalik */}
      <div style={{ position: 'absolute', left: -5, top: 182, width: 5, height: 52, borderRadius: 4, background: '#3A426B' }} />
      <div style={{ position: 'absolute', left: -5, top: 248, width: 5, height: 52, borderRadius: 4, background: '#3A426B' }} />
      <div style={{ position: 'absolute', right: -5, top: 215, width: 5, height: 92, borderRadius: 4, background: '#3A426B' }} />

      {/* Bezel dalam hitam pekat */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 66,
          background: '#0C0F21',
          padding: 13,
        }}
      >
        {/* Layar dalam */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 53,
            background: BRAND.canvas,
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Status bar & Dynamic Island */}
          <StatusBar dark={mode === 'qr'} />
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 126,
              height: 28,
              borderRadius: 99,
              background: '#080A18',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
              zIndex: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 10,
            }}
          >
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#1A2444', border: '1.5px solid #2A3866' }} />
          </div>

          {/* Konten sesuai mode */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
              opacity: interpolate(enter, [0, 1], [0.55, 1]),
            }}
          >
            {mode === 'dashboard' && (
              <>
                <div
                  style={{
                    background: `linear-gradient(135deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 55%, ${BRAND.primaryLight} 100%)`,
                    padding: '54px 24px 20px',
                    borderBottomLeftRadius: 30,
                    borderBottomRightRadius: 30,
                    color: BRAND.white,
                    boxShadow: '0 10px 26px rgba(108, 92, 231, 0.24)',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 11,
                          background: 'rgba(255,255,255,0.24)',
                          border: '1px solid rgba(255,255,255,0.34)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          fontSize: 20,
                        }}
                      >
                        P
                      </div>
                      <span style={{ fontWeight: 900, fontSize: 20, letterSpacing: 2 }}>PARKIN</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        background: 'rgba(16, 185, 129, 0.26)',
                        border: '1.5px solid rgba(255,255,255,0.38)',
                        padding: '5px 12px',
                        borderRadius: 99,
                        fontSize: 11,
                        fontWeight: 900,
                        letterSpacing: 1,
                      }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: '#34D399',
                          opacity: livePulse,
                          boxShadow: '0 0 8px #34D399',
                        }}
                      />
                      LIVE
                    </div>
                  </div>
                  <div style={{ fontSize: 14, opacity: 0.86, marginTop: 12 }}>Selamat Pagi,</div>
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 1 }}>Siap Parkir Cepat!</div>
                </div>

                <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div
                    style={{
                      background: BRAND.white,
                      borderRadius: 22,
                      padding: '14px 16px',
                      boxShadow: '0 10px 24px rgba(108,92,231,0.1)',
                      border: `2.5px solid ${BRAND.mint}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        background: BRAND.mintBg,
                        color: '#059669',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '4px 11px',
                        borderRadius: 99,
                      }}
                    >
                      <IconStar size={13} color={BRAND.mint} />
                      Rekomendasi Terbaik
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: BRAND.navy }}>PARKIRAN 2</div>
                        <div style={{ fontSize: 13.5, color: BRAND.muted, marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                          {availSlots} slot tersedia • {gaugePct}% terisi
                        </div>
                      </div>
                      <div style={{ position: 'relative', width: 66, height: 66 }}>
                        <svg width="66" height="66" viewBox="0 0 66 66" shapeRendering="geometricPrecision">
                          <circle cx="33" cy="33" r={gaugeRadius} fill="none" stroke={BRAND.mintBg} strokeWidth="6.5" />
                          <circle
                            cx="33"
                            cy="33"
                            r={gaugeRadius}
                            fill="none"
                            stroke={BRAND.mint}
                            strokeWidth="6.5"
                            strokeLinecap="round"
                            strokeDasharray={gaugeCircumference}
                            strokeDashoffset={gaugeOffset}
                            transform="rotate(-90 33 33)"
                          />
                        </svg>
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 900,
                            fontSize: 16,
                            color: BRAND.mint,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {gaugePct}%
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.navy, marginTop: 2 }}>
                    Status 5 Area Kampus
                  </div>
                  {PARKING_AREAS.map((area, idx) => {
                    const rowEnter = spring({
                      frame: Math.max(0, modeLocalFrame - idx * Math.round(fps * 0.08)),
                      fps,
                      config: { damping: 15, stiffness: 200 },
                    });
                    const isRecommended = area.id === '2';
                    return (
                      <div
                        key={area.id}
                        style={{
                          background: isRecommended ? '#F0FDF8' : BRAND.white,
                          borderRadius: 16,
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          border: isRecommended ? `2px solid ${BRAND.mint}` : '1.5px solid #EEEBF8',
                          boxShadow: isRecommended
                            ? '0 6px 16px rgba(16,185,129,0.14)'
                            : '0 4px 12px rgba(26,32,66,0.05)',
                          transform: `translateX(${interpolate(rowEnter, [0, 1], [24, 0])}px)`,
                          opacity: rowEnter,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: BRAND.navy, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>{area.name}</span>
                            {isRecommended && (
                              <span style={{ color: '#059669', fontSize: 11, fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <IconStar size={11} color={BRAND.mint} />
                                TERBAIK
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: BRAND.muted }}>{area.avail} slot tersisa</div>
                        </div>
                        <div
                          style={{
                            background: area.bg,
                            color: area.color,
                            padding: '5px 11px',
                            borderRadius: 99,
                            fontSize: 11.5,
                            fontWeight: 800,
                          }}
                        >
                          {area.occ}%
                        </div>
                      </div>
                    );
                  })}
                </div>
                <BottomTabBar active="dashboard" />
              </>
            )}

            {mode === 'map' && (
              <>
                <div
                  style={{
                    background: `linear-gradient(135deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 100%)`,
                    padding: '52px 24px 16px',
                    color: BRAND.white,
                    fontWeight: 900,
                    fontSize: 22,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span>Peta Kampus GPS</span>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: 'rgba(16, 185, 129, 0.28)',
                      border: '1px solid rgba(255,255,255,0.34)',
                      padding: '4px 11px',
                      borderRadius: 99,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34D399' }} />
                    Geofence
                  </span>
                </div>
                <div style={{ flex: 1, position: 'relative', background: '#E5F2EC', overflow: 'hidden' }}>
                  <svg viewBox="0 0 480 620" width="100%" height="100%" shapeRendering="geometricPrecision" style={{ position: 'absolute', inset: 0 }}>
                    <rect width="480" height="620" fill="#E9F4EE" />
                    {/* Area taman kampus lembut */}
                    <rect x="26" y="42" width="84" height="102" rx="18" fill="#D5EBDD" />
                    <rect x="372" y="446" width="84" height="96" rx="18" fill="#D5EBDD" />
                    {/* Jalan aspal cerah + garis tengah */}
                    <path d="M0 170 Q240 150 480 210" stroke="#FFFFFF" strokeWidth="28" fill="none" />
                    <path d="M0 170 Q240 150 480 210" stroke="#D7E0EB" strokeWidth="2" strokeDasharray="10 10" fill="none" />
                    <path d="M120 0 L150 620" stroke="#FFFFFF" strokeWidth="24" fill="none" />
                    <path d="M360 0 L340 620" stroke="#FFFFFF" strokeWidth="22" fill="none" />
                    <path d="M0 430 L480 400" stroke="#FFFFFF" strokeWidth="26" fill="none" />
                    {/* Gedung utama berbayangan */}
                    <rect x="184" y="216" width="130" height="148" rx="20" fill="rgba(108,92,231,0.18)" />
                    <rect x="178" y="208" width="130" height="148" rx="20" fill="#D9D3FA" stroke="#BDB4F7" strokeWidth="2.5" />
                    <text x="243" y="289" textAnchor="middle" fill={BRAND.primaryDark} fontSize="16" fontWeight="900" letterSpacing="1">
                      KAMPUS
                    </text>
                    {/* Radius geofencing */}
                    <circle
                      cx="132"
                      cy="380"
                      r={64 + Math.sin(t * 4.8) * 12}
                      fill="rgba(108, 92, 231, 0.16)"
                      stroke={BRAND.primary}
                      strokeWidth="3"
                      strokeDasharray="8 6"
                    />
                    {/* Animated route path */}
                    <path
                      d="M132 380 Q120 346 106 310"
                      fill="none"
                      stroke={BRAND.mint}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="10 10"
                      strokeDashoffset={-t * 72}
                    />
                    {/* Pulsing halo P2 */}
                    <circle
                      cx="106"
                      cy="310"
                      r={28 + Math.sin(t * 6.0) * 11}
                      fill="rgba(16, 185, 129, 0.25)"
                      stroke={BRAND.mint}
                      strokeWidth="2.5"
                    />
                    {/* Titik GPS pengguna */}
                    <circle cx="132" cy="380" r="14" fill={BRAND.primary} stroke="#FFFFFF" strokeWidth="5" />
                  </svg>

                  {PARKING_AREAS.map((area, idx) => {
                    const pinPop = spring({
                      frame: Math.max(0, modeLocalFrame - idx * Math.round(fps * 0.09)),
                      fps,
                      config: { damping: 13, stiffness: 200 },
                    });
                    const isTarget = area.id === '2';
                    return (
                      <div
                        key={area.id}
                        style={{
                          position: 'absolute',
                          left: `${area.x}%`,
                          top: `${area.y}%`,
                          transform: `translate(-50%, -50%) scale(${pinPop * (isTarget ? 1.12 : 1)})`,
                          background: area.color,
                          color: BRAND.white,
                          fontWeight: 900,
                          fontSize: 12.5,
                          padding: '7px 12px',
                          borderRadius: 14,
                          border: '3px solid #FFFFFF',
                          boxShadow: isTarget
                            ? '0 10px 24px rgba(16,185,129,0.5)'
                            : '0 8px 18px rgba(0,0,0,0.2)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        P{area.id} • {area.avail}
                      </div>
                    );
                  })}

                  <div
                    style={{
                      position: 'absolute',
                      left: 18,
                      right: 18,
                      bottom: 18,
                      background: BRAND.white,
                      borderRadius: 22,
                      padding: '16px 18px',
                      boxShadow: '0 14px 32px rgba(26,32,66,0.18)',
                      border: `2px solid ${BRAND.mint}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 11, height: 11, borderRadius: '50%', background: BRAND.mint }} />
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#059669' }}>
                        Geofence Aktif • Dalam Area Kampus
                      </div>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 900, color: BRAND.navy, marginTop: 6 }}>
                      Terdekat: PARKIRAN 2
                    </div>
                    <div style={{ fontSize: 14, color: BRAND.muted, marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                      ± {distMeters} meter • 45 slot masih kosong
                    </div>
                  </div>
                </div>
                <BottomTabBar active="map" />
              </>
            )}

            {mode === 'prediction' && (
              <>
                <div
                  style={{
                    background: `linear-gradient(135deg, ${BRAND.primaryDark} 0%, ${BRAND.primary} 100%)`,
                    padding: '54px 24px 20px',
                    borderBottomLeftRadius: 28,
                    borderBottomRightRadius: 28,
                    color: BRAND.white,
                    flexShrink: 0,
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 900 }}>Prediksi Kepadatan</div>
                  <div style={{ fontSize: 14, opacity: 0.86, marginTop: 3 }}>Hari Ini • Estimasi Per Jam</div>
                </div>
                <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
                  <div
                    style={{
                      background: BRAND.white,
                      borderRadius: 24,
                      padding: 18,
                      boxShadow: '0 10px 24px rgba(108,92,231,0.1)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: BRAND.navy }}>
                        Grafik Okupansi
                      </div>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: BRAND.mintBg,
                          color: '#059669',
                          fontSize: 11,
                          fontWeight: 900,
                          padding: '4px 10px',
                          borderRadius: 99,
                        }}
                      >
                        <IconCheckCircle size={13} color={BRAND.mint} />
                        07:00 / 15:00
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        height: 270,
                        gap: 11,
                      }}
                    >
                      {PREDICTION_BARS.map((bar, idx) => {
                        const barSpring = spring({
                          frame: Math.max(0, modeLocalFrame - idx * Math.round(fps * 0.08)),
                          fps,
                          config: { damping: 14, stiffness: 150 },
                        });
                        const barColor =
                          bar.val >= 85 ? BRAND.coral : bar.val >= 65 ? BRAND.peach : BRAND.mint;
                        const isPeak = bar.time === '09' || bar.time === '11';
                        const focusGlow = isPeak && localT > 0.7;
                        return (
                          <div
                            key={bar.time}
                            style={{
                              flex: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 7,
                            }}
                          >
                            <span style={{ fontSize: 12.5, fontWeight: 900, color: barColor }}>
                              {bar.val}%
                            </span>
                            <div
                              style={{
                                width: '100%',
                                height: `${(bar.val / 100) * 195 * barSpring}px`,
                                background: barColor,
                                borderRadius: 11,
                                boxShadow: focusGlow ? `0 0 18px ${BRAND.coral}88` : 'none',
                                border: focusGlow ? '2px solid #FFFFFF' : 'none',
                              }}
                            />
                            <span style={{ fontSize: 12, fontWeight: 700, color: BRAND.muted }}>
                              {bar.time}:00
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div
                    style={{
                      background: BRAND.peachBg,
                      borderRadius: 18,
                      padding: '15px 16px',
                      border: `2px solid ${BRAND.peach}`,
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#C2410C' }}>
                      Jam Sibuk: 09:00 – 11:00
                    </div>
                    <div style={{ fontSize: 13.5, color: BRAND.navy, marginTop: 4 }}>
                      Berangkat lebih awal ke PARKIRAN 2 atau 4 agar tetap kebagian slot lega!
                    </div>
                  </div>
                  <div
                    style={{
                      background: BRAND.mintBg,
                      borderRadius: 16,
                      padding: '12px 16px',
                      border: `2px solid ${BRAND.mint}`,
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: '#065F46',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <IconLightbulb size={18} color="#059669" />
                    <span>Tip: Cek sebelum berangkat agar bebas antre!</span>
                  </div>
                </div>
                <BottomTabBar active="prediction" />
              </>
            )}

            {mode === 'qr' && (
              <div
                style={{
                  flex: 1,
                  background: 'radial-gradient(circle at 50% 42%, #1D2242 0%, #0E1122 68%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 28,
                  color: BRAND.white,
                  position: 'relative',
                }}
              >
                <div style={{ fontSize: 23, fontWeight: 900, marginBottom: 8 }}>
                  Scan QR Tiket Parkir
                </div>
                <div style={{ fontSize: 14.5, opacity: 0.78, marginBottom: 32 }}>
                  Arahkan kamera ke kode QR gerbang
                </div>
                <div style={{ position: 'relative', width: 292, height: 292, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {checkedIn && (
                    <div
                      style={{
                        position: 'absolute',
                        width: 292,
                        height: 292,
                        borderRadius: 42,
                        border: `6px solid ${BRAND.mint}`,
                        transform: `scale(${interpolate(checkLocal, [0, Math.round(fps * 0.75)], [0.95, 1.32], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        })})`,
                        opacity: interpolate(checkLocal, [0, Math.round(fps * 0.75)], [0.9, 0], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        }),
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                  {[
                    { top: 0, left: 0, borderTop: `7px solid ${BRAND.mint}`, borderLeft: `7px solid ${BRAND.mint}`, borderTopLeftRadius: 24 },
                    { top: 0, right: 0, borderTop: `7px solid ${BRAND.mint}`, borderRight: `7px solid ${BRAND.mint}`, borderTopRightRadius: 24 },
                    { bottom: 0, left: 0, borderBottom: `7px solid ${BRAND.mint}`, borderLeft: `7px solid ${BRAND.mint}`, borderBottomLeftRadius: 24 },
                    { bottom: 0, right: 0, borderBottom: `7px solid ${BRAND.mint}`, borderRight: `7px solid ${BRAND.mint}`, borderBottomRightRadius: 24 },
                  ].map((pos, i) => (
                    <div key={i} style={{ position: 'absolute', width: 44, height: 44, zIndex: 4, ...pos }} />
                  ))}

                  <div
                    style={{
                      width: 268,
                      height: 268,
                      borderRadius: 28,
                      border: '2px solid rgba(16,185,129,0.42)',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(255,255,255,0.06)',
                      overflow: 'hidden',
                    }}
                  >
                    <svg viewBox="0 0 100 100" width="164" height="164" shapeRendering="geometricPrecision">
                      <rect x="8" y="8" width="28" height="28" rx="4" fill="#FFFFFF" />
                      <rect x="14" y="14" width="16" height="16" rx="2" fill="#111322" />
                      <rect x="19" y="19" width="6" height="6" rx="1" fill="#FFFFFF" />
                      <rect x="64" y="8" width="28" height="28" rx="4" fill="#FFFFFF" />
                      <rect x="70" y="14" width="16" height="16" rx="2" fill="#111322" />
                      <rect x="75" y="19" width="6" height="6" rx="1" fill="#FFFFFF" />
                      <rect x="8" y="64" width="28" height="28" rx="4" fill="#FFFFFF" />
                      <rect x="14" y="70" width="16" height="16" rx="2" fill="#111322" />
                      <rect x="19" y="75" width="6" height="6" rx="1" fill="#FFFFFF" />
                      <rect x="44" y="44" width="14" height="14" rx="2" fill="#FFFFFF" />
                      <rect x="64" y="52" width="12" height="12" rx="2" fill="#FFFFFF" />
                      <rect x="52" y="72" width="22" height="14" rx="2" fill="#FFFFFF" />
                      <rect x="76" y="72" width="14" height="18" rx="2" fill="#FFFFFF" />
                      <rect x="46" y="16" width="10" height="16" rx="2" fill="#FFFFFF" />
                      <rect x="46" y="38" width="8" height="4" rx="1" fill="#FFFFFF" />
                      <rect x="14" y="44" width="12" height="10" rx="2" fill="#FFFFFF" />
                    </svg>
                    <div
                      style={{
                        position: 'absolute',
                        left: 14,
                        right: 14,
                        height: 6,
                        borderRadius: 99,
                        background: BRAND.mint,
                        boxShadow: `0 0 24px ${BRAND.mint}`,
                        top: `${16 + ((Math.sin(localT * 5.2) + 1) / 2) * 230}px`,
                      }}
                    />
                  </div>
                </div>

                {checkedIn && (
                  <div style={{ position: 'relative', marginTop: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    {[
                      { x: -28, y: -16, color: BRAND.gold },
                      { x: 274, y: -14, color: BRAND.sky },
                      { x: 286, y: 42, color: BRAND.gold },
                      { x: -22, y: 42, color: BRAND.mint },
                    ].map((sp, idx) => (
                      <div
                        key={idx}
                        style={{
                          position: 'absolute',
                          left: sp.x,
                          top: sp.y,
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: sp.color,
                          transform: `scale(${spring({
                            frame: Math.max(0, checkLocal - idx * Math.round(fps * 0.08)),
                            fps,
                            config: { damping: 10, stiffness: 200 },
                          })})`,
                          opacity: 0.92,
                        }}
                      />
                    ))}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 10,
                        background: BRAND.mint,
                        color: BRAND.white,
                        padding: '14px 26px',
                        borderRadius: 99,
                        fontWeight: 900,
                        fontSize: 19,
                        transform: `scale(${spring({
                          frame: checkLocal,
                          fps,
                          config: { damping: 11, stiffness: 220 },
                        })})`,
                        boxShadow: '0 12px 30px rgba(16,185,129,0.45)',
                      }}
                    >
                      <IconCheckCircle size={22} color="#065F46" />
                      Check-In Berhasil!
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#6EE7B7', letterSpacing: 0.5 }}>
                      PARKIRAN 2 • Slot B-14 Aktif
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
