// Validation bounds synced verbatim with firebase-blueprint.json and firestore.rules

export const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const FIELD_LIMITS = {
  idMax: 128,
  farmerNameMin: 2,
  farmerNameMax: 80,
  farmNameMin: 2,
  farmNameMax: 100,
  regionMin: 2,
  regionMax: 80,
  bioMin: 10,
  bioMax: 1500,
  harvestPracticesMin: 5,
  harvestPracticesMax: 600,
  publicContactMax: 160,
  farmStandHoursMax: 120,
  urlMax: 1000,
  farmPhotosMaxCount: 6,
  specialtiesMaxCount: 8,
  addressLabelMin: 3,
  addressLabelMax: 200,
  directionsNoteMax: 400,
  landmarksMaxCount: 6,
  productNameMin: 2,
  productNameMax: 100,
  unitMin: 1,
  unitMax: 30,
  harvestDateMin: 4,
  harvestDateMax: 30,
  shortDescriptionMin: 5,
  shortDescriptionMax: 240,
  growingStoryMin: 10,
  growingStoryMax: 2000,
  videoTitleMin: 3,
  videoTitleMax: 120,
  farmerIntroMin: 5,
  farmerIntroMax: 500,
  cultivationNotesMin: 5,
  cultivationNotesMax: 800,
  durationLabelMax: 20,
} as const;

export function slugifyId(prefix: string, label: string): string {
  const clean = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  const id = `${prefix}_${clean || 'item'}_${rand}`;
  return id.slice(0, FIELD_LIMITS.idMax);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampStringList(items: string[], maxItems: number, itemMaxLen = 1000): string[] {
  return items
    .map((item) => item.trim().slice(0, itemMaxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function validateCoordinates(lat: number, lng: number): string | null {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return 'Latitude must be between -90 and 90 degrees.';
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return 'Longitude must be between -180 and 180 degrees.';
  }
  return null;
}

export function isValidDocumentId(id: string): boolean {
  return id.length >= 1 && id.length <= FIELD_LIMITS.idMax && VALID_ID_PATTERN.test(id);
}
