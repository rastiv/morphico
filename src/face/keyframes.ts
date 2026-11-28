// Keyframed timing for face reactions (reactions.ts, wink.ts): values at moments of a gesture, eased between them.

export type Keyframes = [time: number, value: number][];

/** The value at `progress` along keyframes, eased in and out between each two (smoothstep). */
export const keyframeValueAt = (keyframes: Keyframes, progress: number): number => {
  const nextIndex = keyframes.findIndex(([time]) => time >= progress);
  if (nextIndex <= 0) return keyframes[Math.max(nextIndex, 0)][1];
  const [startTime, startValue] = keyframes[nextIndex - 1], [endTime, endValue] = keyframes[nextIndex];
  const share = (progress - startTime) / (endTime - startTime);
  return startValue + (endValue - startValue) * share * share * (3 - 2 * share);
};

/** 0 → 1 → 0: in quickly, held, out at the end (how far the mood and the squash go). */
export const heldEnvelope = (progress: number): number => keyframeValueAt([[0, 0], [0.18, 1], [0.72, 1], [1, 0]], progress);
