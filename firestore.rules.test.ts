/**
 * Security Rule Verification Spec for دكتور هايس (hiace-doctor)
 * Verifies that all Dirty Dozen attack payloads are blocked by firestore.rules.
 */
export const dirtyDozenCases = [
  { name: 'Cross-Tenant Bus Read', path: '/users/userA/buses/bus1', op: 'get', authUid: 'userB', expected: 'PERMISSION_DENIED' },
  { name: 'Blanket List Query', path: '/users/userA/buses', op: 'list', authUid: 'userB', expected: 'PERMISSION_DENIED' },
  { name: 'Identity Spoofing on Create', path: '/users/userA/buses/bus1', op: 'create', authUid: 'userA', payload: { ownerId: 'userB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection', path: '/users/userA/buses/bus1', op: 'create', authUid: 'userA', payload: { isAdmin: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified Email Bypass', path: '/users/userA/buses/bus1', op: 'create', authUid: 'userA', emailVerified: false, expected: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning', path: `/users/userA/buses/${'a'.repeat(200)}`, op: 'create', authUid: 'userA', expected: 'PERMISSION_DENIED' },
  { name: 'Timestamp Forgery', path: '/users/userA/buses/bus1', op: 'create', authUid: 'userA', payload: { createdAt: 'client-fake' }, expected: 'PERMISSION_DENIED' },
  { name: 'Immutable Field Tampering', path: '/users/userA/buses/bus1', op: 'update', authUid: 'userA', payload: { ownerId: 'userB' }, expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded Array Poisoning', path: '/users/userA/inspections/insp1', op: 'create', authUid: 'userA', payload: { dtcs: Array(31).fill('P0171') }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid Injector Code Length', path: '/users/userA/injectorLogs/log1', op: 'create', authUid: 'userA', payload: { newCode: 'SHORT123' }, expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated PII Read', path: '/users/userA/reminders/rem1', op: 'get', authUid: null, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow Update Bypass', path: '/users/userA/repairs/rep1', op: 'update', authUid: 'userA', payload: { secretNote: 'leak' }, expected: 'PERMISSION_DENIED' },
];
