import { motion, useScroll, useSpring } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Refined architectural easing curve used across AB RESOURCES for calm,
 * confident motion without bouncy gimmicks.
 */
export const EASE_ARCHITECTURAL = [0.16, 1, 0.3, 1] as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Subtle vertical fade-in on scroll (below the fold) or mount (`immediate`).
 * Uses compositor-only properties (transform + opacity).
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className = '',
  immediate = false,
}: RevealProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay, ease: EASE_ARCHITECTURAL }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.58, delay, ease: EASE_ARCHITECTURAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

export function StaggerGroup({
  children,
  className = '',
  stagger = 0.08,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.52, ease: EASE_ARCHITECTURAL },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Razor-thin gold scroll progress indicator attached to the sticky header edge.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[2px] w-full bg-[#F5B900] pointer-events-none"
    />
  );
}

/**
 * Crisp architectural gold hairline that draws across on entrance.
 */
export function GoldRule({ className = '', immediate = false }: { className?: string; immediate?: boolean }) {
  if (immediate) {
    return (
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.65, delay: 0.15, ease: EASE_ARCHITECTURAL }}
        style={{ transformOrigin: '0% 50%' }}
        className={`inline-block h-[2px] w-8 bg-[#F5B900] align-middle ${className}`}
      />
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.6, ease: EASE_ARCHITECTURAL }}
      style={{ transformOrigin: '0% 50%' }}
      className={`inline-block h-[2px] w-8 bg-[#F5B900] align-middle ${className}`}
    />
  );
}

interface PageTransitionProps {
  routeKey: string;
  children: ReactNode;
}

export function PageTransition({ routeKey, children }: PageTransitionProps) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.26, ease: EASE_ARCHITECTURAL }}
    >
      {children}
    </motion.div>
  );
}
