export const transitions = {
  spring: {
    type: 'spring' as const,
    stiffness: 340,
    damping: 26,
    mass: 0.9,
  },
  springBouncy: {
    type: 'spring' as const,
    stiffness: 460,
    damping: 20,
  },
  springSnappy: {
    type: 'spring' as const,
    stiffness: 520,
    damping: 32,
  },
  smooth: {
    type: 'tween' as const,
    duration: 0.28,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  sheet: {
    type: 'spring' as const,
    damping: 32,
    stiffness: 360,
    mass: 0.85,
  },
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.08,
    },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: transitions.spring,
  },
};
