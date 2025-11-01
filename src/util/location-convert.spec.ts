import { svy21ToWgs84 } from './location-convert';

describe('svy21ToWgs84', () => {
  const originEasting = 28001.642;
  const originNorthing = 38744.572;
  const expectedLat = 1.366666;
  const expectedLong = 103.833333;

  test('converts SVY21 origin to expected WGS84 lat/long', () => {
    const { lat, long } = svy21ToWgs84(originEasting, originNorthing);
    expect(lat).toBeCloseTo(expectedLat, 6);
    expect(long).toBeCloseTo(expectedLong, 6);
  });

  test('returns numeric lat and long for arbitrary input', () => {
    const { lat, long } = svy21ToWgs84(
      originEasting + 1234.5,
      originNorthing + 678.9,
    );
    expect(typeof lat).toBe('number');
    expect(typeof long).toBe('number');
    expect(Number.isFinite(lat)).toBe(true);
    expect(Number.isFinite(long)).toBe(true);
  });

  test('latitude increases when northing increases; longitude increases when easting increases', () => {
    const base = svy21ToWgs84(30000, 40000);
    const northingHigher = svy21ToWgs84(30000, 41000);
    const eastingHigher = svy21ToWgs84(31000, 40000);

    expect(northingHigher.lat).toBeGreaterThan(base.lat);

    expect(eastingHigher.long).toBeGreaterThan(base.long);
  });
});
