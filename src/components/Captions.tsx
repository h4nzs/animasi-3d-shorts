import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type CaptionItem = {
  /** Frame mulai teks muncul. */
  startFrame: number;
  /** Frame teks menghilang. */
  endFrame: number;
  /** Teks pendek (ideal 2-5 kata agar mudah dibaca cepat). */
  text: string;
  /** Opsional: nama pembicara di atas caption. */
  speaker?: string;
  /** Opsional: warna aksen pembicara / badge. */
  accentColor?: string;
};

export type CaptionsProps = {
  items: CaptionItem[];
  /** Default 'bottom' (aman di atas UI bawah Reels/TikTok/Shorts). */
  placement?: 'bottom' | 'top';
};

export const Captions: React.FC<CaptionsProps> = ({
  items,
  placement = 'bottom',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = items.find(
    (item) => frame >= item.startFrame && frame < item.endFrame,
  );
  if (!active) return null;

  const localFrame = frame - active.startFrame;
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  const translateY = interpolate(pop, [0, 1], [18, 0]);
  const scale = interpolate(pop, [0, 1], [0.88, 1]);
  const opacity = interpolate(localFrame, [0, 3], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const accent = active.accentColor ?? '#FFD447';

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 150, // sisakan ruang tombol Like/Comment/Share di kanan
        ...(placement === 'bottom' ? { bottom: 360 } : { top: 250 }),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          opacity,
          transform: `translateY(${translateY}px) scale(${scale})`,
        }}
      >
        {active.speaker ? (
          <div
            style={{
              backgroundColor: accent,
              color: '#111118',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
              fontSize: 28,
              lineHeight: 1,
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              padding: '8px 18px',
              borderRadius: 10,
              border: '3px solid #111118',
            }}
          >
            {active.speaker}
          </div>
        ) : null}

        <div
          style={{
            color: '#FFFFFF',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontWeight: 900,
            fontSize: 60,
            lineHeight: 1.12,
            textAlign: 'center',
            textTransform: 'uppercase',
            WebkitTextStroke: '3px #111118',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 0 #111118',
            maxWidth: '100%',
            wordWrap: 'break-word',
          }}
        >
          {active.text}
        </div>
      </div>
    </div>
  );
};
