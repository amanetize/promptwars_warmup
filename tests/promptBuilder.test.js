import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMessages } from '../src/promptBuilder.js';

test('includes budget, servings and pantry items in the user prompt', () => {
  const messages = buildMessages({
    dietaryPreferences: 'vegetarian',
    budget: 400,
    currency: 'INR',
    servings: 2,
    timeAvailableMinutes: 30,
    pantryItems: ['rice', 'onions'],
  });

  assert.equal(messages[0].role, 'system');
  assert.equal(messages[1].role, 'user');
  assert.match(messages[1].content, /400 INR/);
  assert.match(messages[1].content, /2 serving/);
  assert.match(messages[1].content, /rice, onions/);
  assert.match(messages[1].content, /vegetarian/);
});

test('handles no pantry items and no dietary preferences', () => {
  const messages = buildMessages({
    dietaryPreferences: '',
    budget: 200,
    currency: 'USD',
    servings: 1,
    timeAvailableMinutes: 20,
    pantryItems: [],
  });
  assert.match(messages[1].content, /No ingredients on hand/);
  assert.match(messages[1].content, /No specific dietary preferences/);
});
