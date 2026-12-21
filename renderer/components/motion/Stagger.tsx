import { Children, type PropsWithChildren } from "react";
import FadeIn from "./FadeIn";

type StaggerProps = PropsWithChildren<{
  /** Delay between two children in milliseconds. */
  step?: number;
  /** Upper bound for the delay so long lists do not feel slow. */
  maxDelay?: number;
}>;

/**
 * Wraps every child in a FadeIn with an increasing delay. Useful inside
 * grids and stacks, e.g. `<SimpleGrid><Stagger>...</Stagger></SimpleGrid>`.
 */
const Stagger = ({ children, step = 50, maxDelay = 500 }: StaggerProps) => (
  <>
    {Children.toArray(children).map((child, index) => (
      <FadeIn key={index} delay={Math.min(index * step, maxDelay)}>
        {child}
      </FadeIn>
    ))}
  </>
);

export default Stagger;
