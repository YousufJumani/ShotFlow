/** Number of frames of a shot, rounded to whole frames. */
export const toFrames = (seconds: number, fps: number): number => Math.round(seconds * fps);
