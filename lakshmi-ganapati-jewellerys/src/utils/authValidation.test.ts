import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFirebaseAuthError,
  isValidAdminEmail,
  validateAdminPasswordPair,
} from './authValidation';

test('validateAdminPasswordPair enforces length, complexity, and match', () => {
  assert.match(validateAdminPasswordPair('abc123', 'abc123') || '', /at least 8/);
  assert.match(validateAdminPasswordPair('abcdefgh', 'abcdefgh') || '', /letter and one number/);
  assert.match(validateAdminPasswordPair('12345678', '12345678') || '', /letter and one number/);
  assert.match(validateAdminPasswordPair('GoldShop123', 'GoldShop124') || '', /do not match/);
  assert.equal(validateAdminPasswordPair('GoldShop123', 'GoldShop123'), null);
});

test('isValidAdminEmail validates email format cleanly', () => {
  assert.equal(isValidAdminEmail('nlupeshvardhan@gmail.com'), true);
  assert.equal(isValidAdminEmail('invalid-email'), false);
  assert.equal(isValidAdminEmail(''), false);
});

test('formatFirebaseAuthError detects auth/operation-not-allowed and invalid credentials', () => {
  const opNotAllowed = formatFirebaseAuthError(
    new Error('Firebase: Error (auth/operation-not-allowed).'),
  );
  assert.equal(opNotAllowed.needsConsoleEmailProvider, true);
  assert.match(opNotAllowed.message, /Enable the Email\/Password provider/i);

  const invalidCred = formatFirebaseAuthError(
    new Error('Firebase: Error (auth/invalid-credential).'),
  );
  assert.equal(invalidCred.needsConsoleEmailProvider, false);
  assert.match(invalidCred.message, /Incorrect admin email or password/i);
});
