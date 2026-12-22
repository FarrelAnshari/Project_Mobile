import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND, FONT_FAMILY } from '../theme';

export type PhoneScreenMode = 'dashboard' | 'map' | 'prediction_qr';

interface PhoneMockupProps {
  mode: PhoneScreenMode;
  modeLocalFrame: number;
  modeDurationFrames: number;
}

const PARKING_AREAS = [
  { id: '1', name: 'PARKIRAN 1', avail: 28, occ: 72, status: 'BUSY', color: BRAND.peach, bg: BRAND.peachBg, x: 24, y: 24 },
  { id: '2', name: 'PARKIRAN 2', avail: 45, occ: 44, status: 'AVAILABLE', color: BRAND.mint, bg: BRAND.mintBg, x: 22, y: 50 },
  { id: '3', name: 'PARKIRAN 3', avail: 2, occ: 98, status: 'NEAR FULL', color: BRAND.coral, bg: BRAND.coralBg, x: 52, y: 76 },
  { id: '4', name: 'PARKIRAN 4', avail: 62, occ: 48, status: 'AVAILABLE', color: BRAND.mint, bg: BRAND.mintBg, x: 74, y: 26 },
  { id: '5', name: 'PARKIRAN 5', avail: 14, occ: 80, status: 'BUSY', color: BRAND.peach, bg: BRAND.peachBg, x: 80, y: 50 },
];

const PREDICTION_BARS = [
  { time: '07', val: 42 },
  { time: '09', val: 86 },
  { time: '11', val: 94 },
  { time: '13', val: 68 },
  { time: '15', val: 54 },
  { time: '17', val: 38 },
];

/**
 * Mockup Smartphone vektor beresolusi tajam yang memperagakan
 * 3 fitur asli Parkin secara akurat sesuai codebase:
 *  1. Dashboard 5 Area (PARKIRAN 1–5) + Rekomendasi PARKIRAN 2
 *  2. Peta Kampus GPS & Geofencing
 *  3. Prediksi Kepadatan per jam + Scan QR Tiket Parkir
 */
export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  mode,
  modeLocalFrame,
  modeDurationFrames,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const enter = spring({
    frame: modeLocalFrame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  // Ripple sentuhan jari simulasi di tengah transisi fitur
  const tapProgress = interpolate(modeLocalFrame, [28, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const showTap = modeLocalFrame >= 24 && modeLocalFrame <= 56;
  const tapPos =
    mode === 'dashboard'
      ? { x: 260, y: 315 }
      : mode === 'map'
        ? { x: 138, y: 350 }
        : { x: 260, y: 420 };

  // Untuk mode ke-3: separuh awal tampilkan Prediksi, separuh akhir tampilkan Scan QR
  const halfPoint = Math.floor(modeDurationFrames * 0.52);
  const showScanner = mode === 'prediction_qr' && modeLocalFrame >= halfPoint;
  const scannerLocalFrame = Math.max(0, modeLocalFrame - halfPoint);

  return (
    <div
      style={{
        width: 520,
        height: 920,
        borderRadius: 68,
        background: BRAND.navy,
        padding: 18,
        boxShadow: '0 40px 80px rgba(26, 32, 66, 0.32)',
        position: 'relative',
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Tombol samping */}
      <div
        style={{
          position: 'absolute',
          right: -6,
          top: 210,
          width: 6,
          height: 92,
          borderRadius: 4,
          background: '#2E365F',
        }}
      />

      {/* Layar dalam */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 52,
          background: BRAND.canvas,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Dynamic Island / Notch */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 140,
            height: 30,
            borderRadius: 99,
            background: BRAND.navy,
            zIndex: 20,
          }}
        />

        {/* Konten sesuai mode */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
            opacity: interpolate(enter, [0, 1], [0.4, 1]),
          }}
        >
          {mode === 'dashboard' && (
            <>
              {/* Header Ungu Clay Parkin */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.primaryLight} 100%)`,
                  padding: '62px 26px 26px',
                  borderBottomLeftRadius: 34,
                  borderBottomRightRadius: 34,
                  color: BRAND.white,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: 'rgba(255,255,255,0.24)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: 22,
                      }}
                    >
                      P
                    </div>
                    <span style={{ fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>PARKIN</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(255,255,255,0.2)' }} />
                    <div style={{ width: 34, height: 34, borderRadius: 11, background: 'rgba(255,255,255,0.28)' }} />
                  </div>
                </div>
                <div style={{ fontSize: 16, opacity: 0.85, marginTop: 18 }}>Selamat Pagi,</div>
                <div style={{ fontSize: 28, fontWeight: 900, marginTop: 2 }}>Siap Parkir Cepat!</div>
              </div>

              {/* Body */}
              <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Kartu Rekomendasi Terbaik */}
                <div
                  style={{
                    background: BRAND.white,
                    borderRadius: 24,
                    padding: 20,
                    boxShadow: '0 10px 24px rgba(108,92,231,0.12)',
                    border: `2.5px solid ${BRAND.mint}`,
                  }}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      background: BRAND.mintBg,
                      color: BRAND.mint,
                      fontWeight: 800,
                      fontSize: 13,
                      padding: '5px 12px',
                      borderRadius: 99,
                    }}
                  >
                    ★ Rekomendasi Terbaik
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 900, color: BRAND.navy }}>PARKIRAN 2</div>
                      <div style={{ fontSize: 15, color: BRAND.muted, marginTop: 2 }}>45 slot tersedia • 44% terisi</div>
                    </div>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: '50%',
                        border: `7px solid ${BRAND.mint}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: 19,
                        color: BRAND.mint,
                      }}
                    >
                      44%
                    </div>
                  </div>
                </div>

                {/* Daftar 5 Area Parkiran */}
                <div style={{ fontSize: 16, fontWeight: 800, color: BRAND.navy, marginTop: 4 }}>
                  Status 5 Area Kampus
                </div>
                {PARKING_AREAS.map((area, idx) => {
                  const rowEnter = spring({
                    frame: Math.max(0, modeLocalFrame - idx * 5),
                    fps,
                    config: { damping: 14, stiffness: 200 },
                  });
                  return (
                    <div
                      key={area.id}
                      style={{
                        background: BRAND.white,
                        borderRadius: 18,
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 6px 14px rgba(26,32,66,0.06)',
                        transform: `translateX(${interpolate(rowEnter, [0, 1], [30, 0])}px)`,
                        opacity: rowEnter,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: BRAND.navy }}>{area.name}</div>
                        <div style={{ fontSize: 13, color: BRAND.muted }}>{area.avail} slot tersisa</div>
                      </div>
                      <div
                        style={{
                          background: area.bg,
                          color: area.color,
                          padding: '6px 12px',
                          borderRadius: 99,
                          fontSize: 12,
                          fontWeight: 800,
                        }}
                      >
                        {area.occ}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {mode === 'map' && (
            <>
              <div
                style={{
                  background: BRAND.primary,
                  padding: '62px 26px 20px',
                  color: BRAND.white,
                  fontWeight: 900,
                  fontSize: 24,
                }}
              >
                Peta Kampus GPS
              </div>
              <div style={{ flex: 1, position: 'relative', background: '#E6F0EC', overflow: 'hidden' }}>
                {/* Jalan vektor kampus */}
                <svg viewBox="0 0 480 640" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
                  <rect width="480" height="640" fill="#E8F3EC" />
                  <path d="M0 170 Q240 150 480 210" stroke="#FFFFFF" strokeWidth="26" fill="none" />
                  <path d="M120 0 L150 640" stroke="#FFFFFF" strokeWidth="22" fill="none" />
                  <path d="M360 0 L340 640" stroke="#FFFFFF" strokeWidth="20" fill="none" />
                  <path d="M0 440 L480 410" stroke="#FFFFFF" strokeWidth="24" fill="none" />
                  {/* Blok gedung */}
                  <rect x="180" y="210" width="130" height="150" rx="18" fill="#D5D0F7" />
                  <text x="245" y="292" textAnchor="middle" fill={BRAND.primaryDark} fontSize="16" fontWeight="800">
                    KAMPUS
                  </text>
                  {/* Radius geofencing */}
                  <circle
                    cx="132"
                    cy="320"
                    r={68 + Math.sin(frame * 0.16) * 14}
                    fill="rgba(108, 92, 231, 0.18)"
                    stroke={BRAND.primary}
                    strokeWidth="3"
                    strokeDasharray="8 6"
                  />
                  {/* Titik GPS pengguna */}
                  <circle cx="132" cy="320" r="14" fill={BRAND.primary} stroke="#FFFFFF" strokeWidth="5" />
                </svg>

                {/* Pin Area Parkir */}
                {PARKING_AREAS.map((area, idx) => {
                  const pinPop = spring({
                    frame: Math.max(0, modeLocalFrame - idx * 6),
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
                        fontSize: 13,
                        padding: '8px 12px',
                        borderRadius: 16,
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 8px 18px rgba(0,0,0,0.2)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      P{area.id} • {area.avail}
                    </div>
                  );
                })}

                {/* Info Card Geofencing Bawah */}
                <div
                  style={{
                    position: 'absolute',
                    left: 20,
                    right: 20,
                    bottom: 24,
                    background: BRAND.white,
                    borderRadius: 24,
                    padding: 20,
                    boxShadow: '0 14px 32px rgba(26,32,66,0.18)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: BRAND.mint }} />
                    <div style={{ fontSize: 15, fontWeight: 800, color: BRAND.mint }}>
                      Geofence Aktif • Dalam Area Kampus
                    </div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: BRAND.navy, marginTop: 8 }}>
                    Terdekat: PARKIRAN 2
                  </div>
                  <div style={{ fontSize: 15, color: BRAND.muted, marginTop: 2 }}>
                    ± 85 meter • 45 slot masih kosong
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === 'prediction_qr' && !showScanner && (
            <>
              <div
                style={{
                  background: BRAND.primary,
                  padding: '62px 26px 24px',
                  borderBottomLeftRadius: 30,
                  borderBottomRightRadius: 30,
                  color: BRAND.white,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 900 }}>Prediksi Kepadatan</div>
                <div style={{ fontSize: 15, opacity: 0.85, marginTop: 4 }}>Hari Ini • Estimasi Per Jam</div>
              </div>
              <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
                <div
                  style={{
                    background: BRAND.white,
                    borderRadius: 26,
                    padding: 22,
                    boxShadow: '0 10px 24px rgba(108,92,231,0.1)',
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 800, color: BRAND.navy, marginBottom: 20 }}>
                    Grafik Okupansi Kampus
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      height: 280,
                      gap: 12,
                    }}
                  >
                    {PREDICTION_BARS.map((bar, idx) => {
                      const barSpring = spring({
                        frame: Math.max(0, modeLocalFrame - idx * 4),
                        fps,
                        config: { damping: 14, stiffness: 150 },
                      });
                      const barColor =
                        bar.val >= 85 ? BRAND.coral : bar.val >= 65 ? BRAND.peach : BRAND.mint;
                      return (
                        <div
                          key={bar.time}
                          style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <span style={{ fontSize: 13, fontWeight: 800, color: barColor }}>
                            {bar.val}%
                          </span>
                          <div
                            style={{
                              width: '100%',
                              height: `${(bar.val / 100) * 200 * barSpring}px`,
                              background: barColor,
                              borderRadius: 12,
                            }}
                          />
                          <span style={{ fontSize: 13, fontWeight: 700, color: BRAND.muted }}>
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
                    borderRadius: 20,
                    padding: 18,
                    border: `2px solid ${BRAND.peach}`,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#C2410C' }}>
                    Jam Sibuk: 09:00 – 11:00
                  </div>
                  <div style={{ fontSize: 14, color: BRAND.navy, marginTop: 4 }}>
                    Berangkat lebih awal ke PARKIRAN 2 atau 4 agar tetap kebagian slot lega!
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === 'prediction_qr' && showScanner && (
            <div
              style={{
                flex: 1,
                background: '#111322',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 28,
                color: BRAND.white,
                position: 'relative',
              }}
            >
              <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 10 }}>
                Scan QR Tiket Parkir
              </div>
              <div style={{ fontSize: 15, opacity: 0.75, marginBottom: 34 }}>
                Arahkan kamera ke kode QR gerbang
              </div>
              {/* Frame Scanner */}
              <div
                style={{
                  width: 280,
                  height: 280,
                  borderRadius: 34,
                  border: `5px solid ${BRAND.mint}`,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                }}
              >
                {/* QR vektor sederhana */}
                <svg viewBox="0 0 100 100" width="160" height="160">
                  <rect x="8" y="8" width="28" height="28" rx="4" fill="#FFFFFF" />
                  <rect x="14" y="14" width="16" height="16" rx="2" fill="#111322" />
                  <rect x="64" y="8" width="28" height="28" rx="4" fill="#FFFFFF" />
                  <rect x="70" y="14" width="16" height="16" rx="2" fill="#111322" />
                  <rect x="8" y="64" width="28" height="28" rx="4" fill="#FFFFFF" />
                  <rect x="14" y="70" width="16" height="16" rx="2" fill="#111322" />
                  <rect x="44" y="44" width="14" height="14" rx="2" fill="#FFFFFF" />
                  <rect x="64" y="52" width="12" height="12" rx="2" fill="#FFFFFF" />
                  <rect x="52" y="72" width="22" height="14" rx="2" fill="#FFFFFF" />
                  <rect x="76" y="72" width="14" height="18" rx="2" fill="#FFFFFF" />
                  <rect x="46" y="16" width="10" height="16" rx="2" fill="#FFFFFF" />
                </svg>
                {/* Garis laser scan */}
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    height: 6,
                    borderRadius: 99,
                    background: BRAND.mint,
                    boxShadow: `0 0 22px ${BRAND.mint}`,
                    top: `${16 + ((Math.sin(scannerLocalFrame * 0.18) + 1) / 2) * 240}px`,
                  }}
                />
              </div>

              {/* Badge Check-In Berhasil */}
              {scannerLocalFrame > 32 && (
                <div
                  style={{
                    marginTop: 36,
                    background: BRAND.mint,
                    color: BRAND.white,
                    padding: '16px 28px',
                    borderRadius: 99,
                    fontWeight: 900,
                    fontSize: 20,
                    transform: `scale(${spring({
                      frame: scannerLocalFrame - 32,
                      fps,
                      config: { damping: 11, stiffness: 220 },
                    })})`,
                    boxShadow: '0 12px 30px rgba(16,185,129,0.45)',
                  }}
                >
                  ✓ Check-In Berhasil!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Simulasi sentuhan jari / tap ripple */}
        {showTap && (
          <div
            style={{
              position: 'absolute',
              left: tapPos.x,
              top: tapPos.y,
              width: 72,
              height: 72,
              marginLeft: -36,
              marginTop: -36,
              borderRadius: '50%',
              background: 'rgba(108, 92, 231, 0.25)',
              border: `4px solid ${BRAND.primary}`,
              transform: `scale(${interpolate(tapProgress, [0, 1], [0.4, 1.5])})`,
              opacity: interpolate(tapProgress, [0, 0.7, 1], [0.95, 0.55, 0]),
              pointerEvents: 'none',
              zIndex: 30,
            }}
          />
        )}
      </div>
    </div>
  );
};
