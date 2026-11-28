import { jsx as _jsx } from "react/jsx-runtime";
import { motion, useScroll, useSpring } from "framer-motion";
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 20,
    mass: 0.3,
  });
  return _jsx(motion.div, {
    style: { scaleX },
    className:
      "fixed left-0 right-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-emerald-500 via-amber-500 to-fuchsia-500",
  });
}
