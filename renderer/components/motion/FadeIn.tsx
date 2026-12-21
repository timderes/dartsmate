import type { CSSProperties, PropsWithChildren } from "react";

type FadeInProps = PropsWithChildren<{
  /** Delay in milliseconds before the animation starts. */
  delay?: number;
  style?: CSSProperties;
}>;

/**
 * Fades and slides its children in on mount (CSS only, honours
 * `prefers-reduced-motion`).
 */
const FadeIn = ({ children, delay = 0, style }: FadeInProps) => (
  <div
    className="dm-enter"
    style={{ "--dm-delay": `${delay}ms`, ...style } as CSSProperties}
  >
    {children}
  </div>
);

export default FadeIn;
