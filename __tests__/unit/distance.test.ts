import { distanceM } from '../../src/utils/distance';

describe('distanceM', () => {
  it('should return 0 meters for identical coordinates', () => {
    const dist = distanceM(8.4542, 124.6319, 8.4542, 124.6319);
    expect(dist).toBe(0);
  });

  it('should calculate accurate distance in meters between two nearby campus coordinates', () => {
    // Distance between ICT Lab (8.4542, 124.6319) and Science Hall (8.4549, 124.6325)
    const dist = distanceM(8.4542, 124.6319, 8.4549, 124.6325);
    expect(dist).toBeGreaterThan(50);
    expect(dist).toBeLessThan(150);
  });

  it('should calculate large distance for far coordinates', () => {
    // CDO vs Manila
    const dist = distanceM(8.4542, 124.6319, 14.5995, 120.9842);
    expect(dist).toBeGreaterThan(700000); // > 700km
  });
});
