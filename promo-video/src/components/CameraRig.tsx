import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

interface CameraRigProps {
  /** Skala zoom dinamis (mis. 1.0 -> 1.05) */
  zoom?: number;
  /** Geser horizontal halus (px) */
  panX?: number;
  /** Geser vertikal halus (px) */
  panY?: number;
  /** Intensitas micro screen-shake dalam px (0 = mati) */
  shake?: number;
  /** Origin transform CSS (default tengah) */
  origin?: string;
  children: React.ReactNode;
}

/**
 * Wrapper kamera dinamis untuk menghindari frame statis:
 * drift zoom / punch-in halus & micro screen-shake yang terkontrol.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  zoom = 1,
  panX = 0,
  panY = 0,
  shake = 0,
  origin = '50% 48%',
  children,
}) => {
  const frame = useCurrentFrame();
  const shakeX = shake > 0 ? Math.sin(frame * 2.15) * shake : 0;
  const shakeY = shake > 0 ? Math.cos(frame * 2.75) * shake * 0.7 : 0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${zoom})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
