import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { transitions } from '../../lib/transitions';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-[90] flex justify-center px-4 pt-safe"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: -18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.94 }}
            transition={transitions.springSnappy}
            className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#15151F]/95 px-4 py-2.5 text-sm font-medium text-white shadow-dock backdrop-blur-xl"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
