// Payload-First Security TDD specification for Firestore rules verification.
// Designed for @firebase/rules-unit-testing against Firestore Emulator.

export interface DirtyDozenScenario {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_SCENARIOS: DirtyDozenScenario[] = [
  {
    id: 1,
    name: 'Unauthenticated Farmer Create',
    collection: 'farmers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects unauthenticated writes to /farmers/{farmerId}.',
  },
  {
    id: 2,
    name: 'Unverified Email Product Create',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects writes when email_verified is false.',
  },
  {
    id: 3,
    name: 'Self-Assigned Admin Role',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects /users/{uid} creation with role outside [farmer, customer].',
  },
  {
    id: 4,
    name: 'Privileged Field Mutation on Update',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects updating role or uid on existing user document.',
  },
  {
    id: 5,
    name: 'PII Cross-User Read',
    collection: 'users',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects reading another user account document.',
  },
  {
    id: 6,
    name: 'Orphaned Product Reference',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects product creation if /farmers/{farmerId} does not exist.',
  },
  {
    id: 7,
    name: 'Cross-Farm Product Injection',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects product creation by a user who does not own the parent farmer.',
  },
  {
    id: 8,
    name: 'Shadow Field Injection',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects extra undocumented keys via keys().hasOnly().',
  },
  {
    id: 9,
    name: 'Owner UID Spoofing',
    collection: 'farmers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects ownerUid != request.auth.uid for non-admin users.',
  },
  {
    id: 10,
    name: 'Document ID Poisoning',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects IDs failing ^[a-zA-Z0-9_\\-]+$ or exceeding 128 chars.',
  },
  {
    id: 11,
    name: 'Server Timestamp Forgery',
    collection: 'farmers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects createdAt/updatedAt not matching request.time.',
  },
  {
    id: 12,
    name: 'String & Array Boundary Overflow',
    collection: 'farmers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Rejects bio > 1500 chars or farmPhotos.size() > 6.',
  },
];
