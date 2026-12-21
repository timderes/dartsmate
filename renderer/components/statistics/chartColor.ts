/** Mantine colour name ("blue" or "blue.6") to a CSS variable. */
export const cssColor = (color: string | undefined, shade = 6): string => {
  if (!color) return "var(--mantine-color-dimmed)";
  const [name, s] = color.split(".");
  return `var(--mantine-color-${name}-${s ?? shade})`;
};
