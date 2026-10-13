import * as m from 'motion/react-m';

// Fades its content in and lifts it slightly, once, when it first appears on the page.
// Pass delay (seconds) to stagger a few of these. People who ask their device for reduced
// motion get the fade without the movement (set in main.jsx).
export default function FadeIn({ delay = 0, className, children }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </m.div>
  );
}
