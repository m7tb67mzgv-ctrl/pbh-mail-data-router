/**
 * PhoenixLogo
 * Single source-of-truth component for the Phoenix Behavioral Healthcare logo.
 *
 * Uses usePdfToPng to render phoenix_final_logo.pdf to a PNG via PDF.js.
 * Falls back to the existing bird PNG while loading or on error.
 *
 * Variants:
 *   "icon"    — compact square logo for header / sidebar / dialogs
 *   "hero"    — full-width branded card for the login screen
 *   "full"    — full logo PNG as a plain <img> (for export, print, etc.)
 */

import { usePdfToPng, FALLBACK_PNG } from '../hooks/usePdfToPng';
import { cn } from '../lib/utils';

// ─── Icon variant ─────────────────────────────────────────────────────────────

interface IconProps {
  variant: 'icon';
  className?: string;
  /** Size of the outer container (Tailwind class, e.g. "w-9 h-9") */
  size?: string;
  alt?: string;
}

// ─── Hero variant (login screen) ─────────────────────────────────────────────

interface HeroProps {
  variant: 'hero';
  className?: string;
}

// ─── Full variant (raw img of the final PNG) ──────────────────────────────────

interface FullProps {
  variant: 'full';
  className?: string;
  alt?: string;
}

type PhoenixLogoProps = IconProps | HeroProps | FullProps;

// ─────────────────────────────────────────────────────────────────────────────

export function PhoenixLogo(props: PhoenixLogoProps) {
  const { status, png } = usePdfToPng();
  const src = status === 'ready' ? png! : FALLBACK_PNG;

  // ── icon ──
  if (props.variant === 'icon') {
    const { size = 'w-9 h-9', className, alt = 'Phoenix Behavioral Healthcare' } = props;
    return (
      <div className={cn('relative shrink-0', size, className)}>
        {/* Soft amber glow halo */}
        <div className="absolute inset-0 bg-amber-500/30 rounded-2xl blur-2xl scale-110" />
        {/* Container */}
        <div className="relative w-full h-full rounded-2xl bg-black border border-amber-500/25 overflow-hidden shadow-lg flex items-center justify-center">
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-contain"
            style={{ imageRendering: 'crisp-edges' }}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  // ── hero ──
  if (props.variant === 'hero') {
    const { className } = props;
    return (
      <div className={cn('relative', className)}>
        {/* Outer amber glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-600 rounded-3xl blur-3xl opacity-30" />

        {status === 'ready' ? (
          /* Show the full converted PNG — it has the dark bg + wordmark baked in */
          <div className="relative rounded-3xl overflow-hidden border border-amber-500/30 shadow-[0_0_80px_rgba(245,158,11,0.2)]">
            <img
              src={src}
              alt="Phoenix Behavioral Healthcare"
              className="w-80 object-contain"
              draggable={false}
            />
          </div>
        ) : (
          /* Skeleton while PDF renders */
          <div className="relative w-80 rounded-3xl bg-[#0c0906] border border-amber-600/30 shadow-[0_0_80px_rgba(245,158,11,0.18)] flex flex-col items-center justify-center gap-2 py-8 px-8">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-36 h-36 rounded-full border border-amber-400/40 shadow-[0_0_40px_rgba(251,191,36,0.3)]" />
              <img
                src={FALLBACK_PNG}
                alt="Phoenix"
                className="relative w-28 h-28 object-contain drop-shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse"
                draggable={false}
              />
            </div>
            <div className="flex flex-col items-center gap-0.5 mt-1">
              <span
                className="text-2xl font-bold uppercase"
                style={{ color: '#c9a84c', fontFamily: 'Georgia, "Times New Roman", serif', letterSpacing: '0.3em' }}
              >
                PHOENIX
              </span>
              <span
                className="text-[11px] uppercase font-medium"
                style={{ color: '#b8953f', fontFamily: 'Georgia, "Times New Roman", serif', letterSpacing: '0.4em' }}
              >
                BEHAVIORAL HEALTHCARE
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── full ──
  const { className, alt = 'Phoenix Behavioral Healthcare' } = props as FullProps;
  return (
    <img
      src={src}
      alt={alt}
      className={cn('object-contain', className)}
      draggable={false}
    />
  );
}
