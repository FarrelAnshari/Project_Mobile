import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND, FONT_FAMILY } from '../theme';

export type PhoneScreenMode = 'map' | 'home_light' | 'notifications' | 'home_dark';

interface PhoneMockupProps {
  mode: PhoneScreenMode;
  modeLocalFrame: number;
  /** True saat switch Light -> Dark sedang di-tap & berubah ke gelap */
  isDarkUi?: boolean;
  /** Frame relatif munculnya tap ripple (bila ada) */
  tapAtLocalFrame?: number;
  tapPos?: { x: number; y: number };
}

const UMM_AREAS = [
  { id: '1', name: 'PARKIRAN 1', avail: 28, occ: 72, color: BRAND.peach, x: 24, y: 24 },
  { id: '2', name: 'PARKIRAN 2', avail: 45, occ: 44, color: BRAND.mint, x: 22, y: 49 },
  { id: '3', name: 'PARKIRAN 3', avail: 2, occ: 98, color: BRAND.coral, x: 48, y: 74 },
  { id: '4', name: 'PARKIRAN 4', avail: 62, occ: 48, color: BRAND.mint, x: 74, y: 26 },
  { id: '5', name: 'PARKIRAN 5', avail: 14, occ: 80, color: BRAND.peach, x: 80, y: 49 },
];

const NOTIF_ITEMS = [
  {
    title: 'Slot Parkir Tersedia',
    body: 'PARKIRAN 2 (Utama UMM III) kini memiliki 45 slot kosong.',
    tag: 'Parkir',
    color: BRAND.mint,
    bg: BRAND.mintBg,
    time: 'Baru saja',
  },
  {
    title: 'Info Peta Kampus',
    body: 'Area terdekat dari posisi Anda di Jl. Karyawiguna terdeteksi.',
    tag: 'Peta GPS',
    color: BRAND.sky,
    bg: BRAND.skyBg,
    time: '4 mnt lalu',
  },
  {
    title: 'Prediksi Jam Padat',
    body: 'Area parkir diprediksi ramai pukul 09.00 WIB. Berangkat lebih awal.',
    tag: 'Prediksi',
    color: BRAND.peach,
    bg: BRAND.peachBg,
    time: '12 mnt lalu',
  },
];

/**
 * Mockup Smartphone PARKIN 100% akurat sesuai codebase terbaru:
 * - Peta Parkir Interaktif (UMM Kampus III & Jl. Karyawiguna)
 * - HomeScreen terbaru: HANYA 2 ikon header (Notifikasi & QR), TANPA badge Real-Time,
 *   TANPA floating button ungu Pindai Tiket, ada chip Favorit: PARKIRAN 2 + Switch Dark/Light di sampingnya
 * - Pusat Notifikasi PARKIN
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  mode,
  modeLocalFrame,
  isDarkUi = false,
  tapAtLocalFrame = -100,
  tapPos = { x: 260, y: 360 },
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const enter = spring({
    frame: modeLocalFrame,
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  const tapElapsed = modeLocalFrame - tapAtLocalFrame;
  const showTap = tapElapsed >= -8 && tapElapsed <= 26;
  const tapProgress = interpolate(tapElapsed, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Palet dinamis untuk Light / Dark mode pada mockup HomeScreen
  const bg = isDarkUi ? '#131426' : BRAND.canvas;
  const surface = isDarkUi ? '#1D1F38' : BRAND.white;
  const textMain = isDarkUi ? '#F8FAFC' : BRAND.navy;
  const textSub = isDarkUi ? '#A8B1CE' : BRAND.muted;
  const headerBg = isDarkUi
    ? '#24224A'
    : `linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.primaryLight} 100%)`;

  return (
    <div
      style={{
        width: 500,
        height: 890,
        borderRadius: 64,
        background: BRAND.navy,
        padding: 16,
        boxShadow: '0 32px 64px rgba(26, 32, 66, 0.28)',
        position: 'relative',
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -6,
          top: 205,
          width: 6,
          height: 86,
          borderRadius: 4,
          background: '#2E365F',
        }}
      />

      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 50,
          background: mode === 'home_light' || mode === 'home_dark' ? bg : BRAND.canvas,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          transition: 'background 0.25s ease',
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 132,
            height: 28,
            borderRadius: 99,
            background: BRAND.navy,
            zIndex: 20,
          }}
        />

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
            opacity: interpolate(enter, [0, 1], [0.55, 1]),
          }}
        >
          {/* ─── MODE 1: PETA PARKIR INTERAKTIF (UMM Kampus III & Jl. Karyawiguna) ─── */}
          {mode === 'map' && (
            <>
              <div
                style={{
                  background: BRAND.primary,
                  padding: '58px 24px 20px',
                  color: BRAND.white,
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900 }}>Peta Parkir Kampus</div>
                <div style={{ fontSize: 13, opacity: 0.88, marginTop: 2 }}>
                  UMM Kampus III • Jl. Karyawiguna
                </div>
              </div>
              <div style={{ flex: 1, position: 'relative', background: '#E6F2EB', overflow: 'hidden' }}>
                <svg viewBox="0 0 468 680" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
                  <rect width="468" height="680" fill="#E6F2EB" />
                  {/* Jalan Raya Tlogomas & Jl. Karyawiguna */}
                  <path d="M0 540 L468 510" stroke="#FFFFFF" strokeWidth="26" fill="none" />
                  <path d="M350 0 L372 680" stroke="#FFFFFF" strokeWidth="22" fill="none" />
                  <path d="M0 190 Q210 165 468 205" stroke="#FFFFFF" strokeWidth="22" fill="none" />
                  <path d="M108 0 L130 680" stroke="#FFFFFF" strokeWidth="18" fill="none" />
                  {/* Label Jalan */}
                  <text x="234" y="534" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="800">
                    Jl. Raya Tlogomas
                  </text>
                  <text
                    x="376"
                    y="380"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="11"
                    fontWeight="800"
                    transform="rotate(-88 376 380)"
                  >
                    Jl. Karyawiguna
                  </text>
                  {/* Blok Kampus */}
                  <rect x="160" y="230" width="150" height="170" rx="18" fill="#DCD6FA" />
                  <text x="235" y="308" textAnchor="middle" fill={BRAND.primaryDark} fontSize="15" fontWeight="900">
                    UMM
                  </text>
                  <text x="235" y="328" textAnchor="middle" fill={BRAND.primaryDark} fontSize="12" fontWeight="700">
                    Kampus III
                  </text>
                  {/* Geofence radius */}
                  <circle
                    cx="132"
                    cy="345"
                    r={62 + Math.sin(frame * 0.16) * 12}
                    fill="rgba(108, 92, 231, 0.16)"
                    stroke={BRAND.primary}
                    strokeWidth="2.5"
                    strokeDasharray="7 5"
                  />
                  <circle cx="132" cy="345" r="13" fill={BRAND.primary} stroke="#FFFFFF" strokeWidth="4.5" />
                </svg>

                {UMM_AREAS.map((area, idx) => {
                  const pinPop = spring({
                    frame: Math.max(0, modeLocalFrame - idx * 5),
                    fps,
                    config: { damping: 12, stiffness: 200 },
                  });
                  return (
                    <div
                      key={area.id}
                      style={{
                        position: 'absolute',
                        left: `${area.x}%`,
                        top: `${area.y}%`,
                        transform: `translate(-50%, -50%) scale(${pinPop})`,
                        background: area.color,
                        color: BRAND.white,
                        fontWeight: 900,
                        fontSize: 12,
                        padding: '7px 11px',
                        borderRadius: 14,
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 6px 14px rgba(0,0,0,0.18)',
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
                    bottom: 22,
                    background: BRAND.white,
                    borderRadius: 22,
                    padding: 18,
                    boxShadow: '0 12px 26px rgba(26,32,66,0.16)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 11, height: 11, borderRadius: '50%', background: BRAND.mint }} />
                    <span style={{ fontSize: 13, fontWeight: 800, color: BRAND.mint }}>
                      Geofence Aktif • Di Area Kampus
                    </span>
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 900, color: BRAND.navy, marginTop: 6 }}>
                    Terdekat: PARKIRAN 2
                  </div>
                  <div style={{ fontSize: 13, color: BRAND.muted, marginTop: 2 }}>
                    45 slot tersedia • Dekat Gerbang Utama
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ─── MODE 2 & 4: HOMESCREEN TERBARU (2 ikon header, Favorit + Dark/Light switch) ─── */}
          {(mode === 'home_light' || mode === 'home_dark') && (
            <>
              <div
                style={{
                  background: headerBg,
                  padding: '58px 22px 20px',
                  borderBottomLeftRadius: 28,
                  borderBottomRightRadius: 28,
                  color: BRAND.white,
                }}
              >
                {/* Header Top: logo kiri + HANYA 2 ikon kanan (Notifikasi & QR) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 11,
                        background: 'rgba(255,255,255,0.24)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: 18,
                      }}
                    >
                      P
                    </div>
                    <span style={{ fontWeight: 900, fontSize: 19, letterSpacing: 1.8 }}>PARKIN</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {/* Ikon 1: Lonceng Notifikasi */}
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        background: 'rgba(255,255,255,0.2)',
                        border: '1px solid rgba(255,255,255,0.32)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        position: 'relative',
                      }}
                    >
                      🔔
                      <div
                        style={{
                          position: 'absolute',
                          top: 5,
                          right: 6,
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: '#F43F5E',
                          border: '1.5px solid #FFFFFF',
                        }}
                      />
                    </div>
                    {/* Ikon 2: QR Scan */}
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        background: 'rgba(255,255,255,0.28)',
                        border: '1px solid rgba(255,255,255,0.38)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 15,
                        fontWeight: 900,
                      }}
                    >
                      ⊞
                    </div>
                  </div>
                </div>

                {/* Sapaan */}
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 13, opacity: 0.85 }}>Selamat Pagi,</div>
                  <div style={{ fontSize: 24, fontWeight: 900 }}>Farrel 👋</div>
                </div>

                {/* Chip preferensi + Switch Dark/Light tepat di sebelah Favorit */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 12 }}>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.16)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      borderRadius: 99,
                      padding: '5px 11px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    🏍 Motor
                  </div>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.20)',
                      border: '1px solid rgba(255,255,255,0.32)',
                      borderRadius: 99,
                      padding: '5px 12px',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    ★ Favorit: PARKIRAN 2
                  </div>
                  {/* Toggle Tema Light/Dark */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background: 'rgba(255,255,255,0.18)',
                      border: '1.5px solid rgba(255,255,255,0.38)',
                      borderRadius: 99,
                      padding: '4px 6px 4px 9px',
                    }}
                  >
                    <span style={{ fontSize: 12 }}>{isDarkUi ? '🌙' : '☀️'}</span>
                    <div
                      style={{
                        width: 34,
                        height: 19,
                        borderRadius: 99,
                        background: isDarkUi ? '#A78BFA' : 'rgba(255,255,255,0.38)',
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          width: 15,
                          height: 15,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          position: 'absolute',
                          top: 2,
                          left: isDarkUi ? 17 : 2,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Body Dashboard Ringkas (tanpa floating button Pindai Tiket) */}
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
                <div
                  style={{
                    background: surface,
                    borderRadius: 20,
                    padding: 18,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    border: isDarkUi ? '1px solid #303456' : '1px solid #EEECF9',
                    boxShadow: isDarkUi ? 'none' : '0 8px 18px rgba(108,92,231,0.08)',
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      border: `7px solid ${BRAND.mint}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: 17,
                      color: BRAND.mint,
                      flexShrink: 0,
                    }}
                  >
                    44%
                  </div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 900, color: textMain }}>Status Kampus</div>
                    <div style={{ fontSize: 13, color: textSub, marginTop: 2 }}>
                      151 slot tersedia dari 5 area
                    </div>
                  </div>
                </div>

                {/* Grid 3 Metrik */}
                <div style={{ display: 'flex', gap: 10 }}>
                  {[
                    { label: 'Kapasitas', val: '460', c: BRAND.primary },
                    { label: 'Area Aktif', val: '5', c: BRAND.mint },
                    { label: 'Favorit', val: 'P2', c: BRAND.peach },
                  ].map((m) => (
                    <div
                      key={m.label}
                      style={{
                        flex: 1,
                        background: surface,
                        borderRadius: 16,
                        padding: '12px 8px',
                        textAlign: 'center',
                        border: isDarkUi ? '1px solid #303456' : '1px solid #EEECF9',
                      }}
                    >
                      <div style={{ fontSize: 20, fontWeight: 900, color: m.c }}>{m.val}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: textSub }}>{m.label}</div>
                    </div>
                  ))}
                </div>

                {/* Kartu Rekomendasi PARKIRAN 2 */}
                <div
                  style={{
                    background: surface,
                    borderRadius: 20,
                    padding: 18,
                    border: `2px solid ${BRAND.mint}`,
                  }}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      background: isDarkUi ? 'rgba(16,185,129,0.2)' : BRAND.mintBg,
                      color: BRAND.mint,
                      padding: '4px 10px',
                      borderRadius: 99,
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    ★ Area Favorit • Rekomendasi
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: textMain, marginTop: 8 }}>
                    PARKIRAN 2
                  </div>
                  <div style={{ fontSize: 13, color: textSub, marginTop: 2 }}>
                    45 slot tersedia • 44% terisi
                  </div>
                  <div
                    style={{
                      height: 10,
                      borderRadius: 99,
                      background: isDarkUi ? '#2A2D4C' : '#EEECF9',
                      marginTop: 12,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ width: '44%', height: '100%', background: BRAND.mint, borderRadius: 99 }} />
                  </div>
                </div>

                {/* Mode Badge Indikator */}
                <div
                  style={{
                    marginTop: 'auto',
                    background: isDarkUi ? '#24224A' : BRAND.primarySoft,
                    color: isDarkUi ? '#C4B5FD' : BRAND.primaryDark,
                    borderRadius: 14,
                    padding: '10px 14px',
                    fontSize: 13,
                    fontWeight: 800,
                    textAlign: 'center',
                  }}
                >
                  {isDarkUi ? '🌙 Mode Gelap Aktif' : '☀️ Mode Terang Aktif'}
                </div>
              </div>
            </>
          )}

          {/* ─── MODE 3: NOTIFIKASI PENTING ─── */}
          {mode === 'notifications' && (
            <>
              <div
                style={{
                  background: BRAND.primary,
                  padding: '58px 24px 20px',
                  borderBottomLeftRadius: 28,
                  borderBottomRightRadius: 28,
                  color: BRAND.white,
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900 }}>Notifikasi PARKIN</div>
                <div style={{ fontSize: 13, opacity: 0.88, marginTop: 2 }}>
                  Info slot, peta & prediksi jam padat
                </div>
              </div>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {NOTIF_ITEMS.map((item, idx) => {
                  const pop = spring({
                    frame: Math.max(0, modeLocalFrame - idx * 6),
                    fps,
                    config: { damping: 14, stiffness: 200 },
                  });
                  return (
                    <div
                      key={item.title}
                      style={{
                        background: BRAND.white,
                        borderRadius: 22,
                        padding: 18,
                        border: `2px solid ${idx === 0 ? BRAND.primary : '#EEECF9'}`,
                        boxShadow: '0 8px 18px rgba(26,32,66,0.08)',
                        transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                        opacity: pop,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          style={{
                            background: item.bg,
                            color: item.color,
                            padding: '4px 10px',
                            borderRadius: 99,
                            fontSize: 11,
                            fontWeight: 800,
                          }}
                        >
                          {item.tag}
                        </span>
                        <span style={{ fontSize: 11, color: BRAND.subtle, fontWeight: 600 }}>{item.time}</span>
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 900, color: BRAND.navy, marginTop: 10 }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: 13, color: BRAND.muted, marginTop: 4, lineHeight: 1.4 }}>
                        {item.body}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Animasi sentuhan jari / tap ripple */}
        {showTap && (
          <div
            style={{
              position: 'absolute',
              left: tapPos.x,
              top: tapPos.y,
              width: 68,
              height: 68,
              marginLeft: -34,
              marginTop: -34,
              borderRadius: '50%',
              background: 'rgba(108, 92, 231, 0.28)',
              border: `4px solid ${BRAND.primary}`,
              transform: `scale(${interpolate(tapProgress, [0, 1], [0.45, 1.45])})`,
              opacity: interpolate(tapProgress, [0, 0.65, 1], [0.95, 0.6, 0]),
              pointerEvents: 'none',
              zIndex: 35,
            }}
          />
        )}
      </div>
    </div>
  );
};
