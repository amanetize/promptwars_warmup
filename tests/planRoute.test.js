import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlanHandler } from '../src/planRoute.js';
import { OpenRouterError } from '../src/openrouter.js';

function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('returns 400 on invalid input', async () => {
  const handler = createPlanHandler({ apiKey: 'test', model: 'test-model' });
  const res = mockRes();
  await handler({ body: { budget: -5 } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /budget/);
});

test('returns 503 when apiKey is missing', async () => {
  const handler = createPlanHandler({ apiKey: '', model: 'test-model' });
  const res = mockRes();
  await handler({ body: { budget: 500 } }, res);
  assert.equal(res.statusCode, 503);
});

test('returns the structured plan from a valid request', async () => {
  const fakePlan = { meals: {}, groceryList: [], substitutions: [], budget: {} };
  const requestCompletion = async () => fakePlan;
  const handler = createPlanHandler({ apiKey: 'test', model: 'test-model', requestCompletion });
  const res = mockRes();
  await handler(
    { body: { budget: 500, currency: 'INR', servings: 2, timeAvailableMinutes: 45, pantryItems: ['rice'] } },
    res
  );
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, fakePlan);
});

test('maps an OpenRouterError to its status code', async () => {
  const requestCompletion = async () => {
    throw new OpenRouterError('rate limited', 429);
  };
  const handler = createPlanHandler({ apiKey: 'test', model: 'test-model', requestCompletion });
  const res = mockRes();
  await handler({ body: { budget: 500 } }, res);
  assert.equal(res.statusCode, 429);
});

test('returns 500 without leaking internals on unexpected errors', async () => {
  const requestCompletion = async () => {
    throw new Error('unexpected internal detail');
  };
  const handler = createPlanHandler({ apiKey: 'test', model: 'test-model', requestCompletion });
  const res = mockRes();
  await handler({ body: { budget: 500 } }, res);
  assert.equal(res.statusCode, 500);
  assert.doesNotMatch(res.body.error, /unexpected internal detail/);
});
