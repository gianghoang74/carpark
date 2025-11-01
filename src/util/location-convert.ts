import proj4 from 'proj4';

const svy21 =
  '+proj=tmerc +lat_0=1.366666 +lon_0=103.833333 ' +
  '+k=1.0 +x_0=28001.642 +y_0=38744.572 ' +
  '+ellps=WGS84 +units=m +no_defs';

const wgs84 = '+proj=longlat +datum=WGS84 +no_defs';

export function svy21ToWgs84(easting: number, northing: number) {
  const [long, lat] = proj4(svy21, wgs84, [easting, northing]);
  return { lat, long };
}
