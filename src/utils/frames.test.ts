import { describe, expect, it } from 'vitest';
import { toFrames } from './frames';

describe('frame counts', () => {
  it('uses the fps of the project and whole frames', () => {
    expect(toFrames(5, 24)).toBe(120);
    expect(toFrames(2.5, 25)).toBe(63);
    expect(toFrames(0.5, 60)).toBe(30);
  });
});
