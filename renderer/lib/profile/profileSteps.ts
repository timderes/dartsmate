/** Number of input steps in the profile creation (excluding the final summary). */
export const PROFILE_INPUT_STEPS = 3;

/**
 * Progress of the creation wizard in percent. The final summary step
 * (index === PROFILE_INPUT_STEPS) counts as 100 %.
 */
export const getStepProgress = (activeStep: number): number => {
  const clamped = Math.min(Math.max(activeStep, 0), PROFILE_INPUT_STEPS);
  return Math.round((clamped / PROFILE_INPUT_STEPS) * 100);
};

/** Form fields that must be valid before leaving a step. */
export const STEP_FIELDS: Record<number, string[]> = {
  0: ["name.firstName", "name.lastName", "username"],
  1: [],
  2: [],
};

export const getStepFields = (step: number): string[] =>
  STEP_FIELDS[step] ?? [];
