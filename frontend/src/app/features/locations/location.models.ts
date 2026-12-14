export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export type MappingStatus = 'MAPPED' | 'UNMAPPED' | 'INVALID';

export interface LocationRecord {
  id: string;
  profileId: string;
  caseId: string | null;
  recordedAt: string;
  locationName: string;
  geoLocation: GeoPoint | null;
  source: string;
  notes: string;
  mappingStatus: MappingStatus;
}

export interface LocationProfile {
  id: string;
  name: string;
  alias: string;
  classification: 'LOW' | 'MEDIUM' | 'HIGH' | 'UNSPECIFIED';
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  createdAt: string;
}

export interface InvestigationCase {
  id: string;
  title: string;
  profileIds: string[];
  status: 'OPEN' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'CLOSED';
}

export function isValidPoint(point: GeoPoint | null): point is GeoPoint {
  if (!point || point.type !== 'Point' || !Array.isArray(point.coordinates)) return false;
  const [longitude, latitude] = point.coordinates;
  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
}

export function toLeafletPoint(point: GeoPoint): [number, number] {
  const [longitude, latitude] = point.coordinates;
  return [latitude, longitude];
}
