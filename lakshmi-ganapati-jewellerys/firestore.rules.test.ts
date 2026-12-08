import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules enforces default deny catch-all and rules_version 2', () => {
  assert.match(rules, /rules_version = '2';/);
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('firestore.rules enforces email_verified and admin role checks', () => {
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /function isAdmin\(\)/);
});

test('firestore.rules enforces Pending status on booking create and blocks auto-confirm', () => {
  assert.match(rules, /incoming\(\)\.status == 'Pending'/);
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
});

test('firestore.rules isolates PII in bookings, enquiries, and customers', () => {
  assert.match(rules, /match \/enquiries\/\{enquiryId\} \{\s*allow get, list: if isAdmin\(\);/);
  assert.match(rules, /allow list: if isAdmin\(\) \|\| \(isSignedIn\(\) && existing\(\)\.customerUid == request\.auth\.uid\);/);
  assert.match(rules, /match \/customers\/\{uid\} \{\s*allow get: if isValidId\(uid\) && \(isAdmin\(\) \|\| \(isSignedIn\(\) && request\.auth\.uid == uid\)\);/);
});
