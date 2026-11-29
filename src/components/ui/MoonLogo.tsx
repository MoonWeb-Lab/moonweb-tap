import { motion, useReducedMotion } from 'framer-motion';

interface MoonLogoProps {
  size?: number;
  accent?: string;
  animateWaves?: boolean;
}

export function MoonLogo({ size = 28, accent = '#E5B869', animateWaves = true }: MoonLogoProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="18" fill="#101017" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="16.5"
        stroke={accent}
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <path
        d="M34.5 18C26.5 18.8 20.5 25.6 21.3 33.8C22 41 27.9 46.5 35.1 46.8C30.2 44.5 27 39.4 27.4 33.5C27.8 27.6 31.8 22.4 37.2 20.4C36.3 19.4 35.4 18.6 34.5 18Z"
        fill={accent}
      />
      <motion.path
        d="M39 26.5C41.3 29.2 41.3 34.8 39 37.5"
        stroke={accent}
        strokeWidth="2.6"
        strokeLinecap="round"
        animate={
          animateWaves && !shouldReduceMotion
            ? { opacity: [0.45, 1, 0.45] }
            : undefined
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M44.5 22C48.3 27.2 48.3 36.8 44.5 42"
        stroke="#38BDF8"
        strokeWidth="2.6"
        strokeLinecap="round"
        animate={
          animateWaves && !shouldReduceMotion
            ? { opacity: [0.25, 0.95, 0.25] }
            : undefined
        }
        transition={{ duration: 2.2, delay: 0.35, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}
