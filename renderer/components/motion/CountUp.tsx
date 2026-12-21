import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@mantine/hooks";

/**
 * Animates a number from its previous value to `value`. Returns the
 * current (interpolated) value; render it with a formatter of your choice.
 */
export const useCountUp = (value: number, duration = 700): number => {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(reduced ? value : 0);
  const from = useRef(reduced ? value : 0);

  useEffect(() => {
    if (reduced || !Number.isFinite(value)) {
      setCurrent(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = origin + (value - origin) * eased;
      from.current = next;
      setCurrent(next);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduced]);

  return current;
};
