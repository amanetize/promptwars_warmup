import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePlanRequest, ValidationError } from '../src/validate.js';

test('applies defaults for optional fields', () => {
  const result = validatePlanRequest({ budget: 500 });
  assert.equal(result.currency, 'INR');
  assert.equal(result.servings, 1);
  assert.equal(result.timeAvailableMinutes, 60);
  assert.deepEqual(result.pantryItems, []);
});

test('rejects non-positive budget', () => {
  assert.throws(() => validatePlanRequest({ budget: 0 }), ValidationError);
});

test('rejects servings out of range', () => {
  assert.throws(() => validatePlanRequest({ budget: 100, servings: 20 }), ValidationError);
});

test('rejects malformed pantryItems', () => {
  assert.throws(() => validatePlanRequest({ budget: 100, pantryItems: ['ok', ''] }), ValidationError);
});

test('rejects non-object body', () => {
  assert.throws(() => validatePlanRequest(null), ValidationError);
});

test('trims and normalizes valid input', () => {
  const result = validatePlanRequest({
    budget: 300,
    dietaryPreferences: '  vegetarian  ',
    currency: ' usd ',
    pantryItems: [' rice ', 'onion'],
  });
  assert.equal(result.dietaryPreferences, 'vegetarian');
  assert.equal(result.currency, 'usd');
  assert.deepEqual(result.pantryItems, ['rice', 'onion']);
});
