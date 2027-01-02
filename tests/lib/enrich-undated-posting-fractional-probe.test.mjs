import test from 'node:test';
import assert from 'node:assert/strict';
import { enrichUndatedPosting } from '../../lib/enrich-undated-posting.mjs';

function providerWithSpy() {
  let calls = 0;
  return {
    get calls() { return calls; },
    async enrichDate(job) {
      calls += 1;
      job.postedAt = 1700000000000;
    },
  };
}

test('a positive fractional caller bound is a probe and spends no detail request', async () => {
  const provider = providerWithSpy();
  const job = {};
  const dated = await enrichUndatedPosting(provider, job, { maxPages: 0.5 });
  assert.equal(provider.calls, 0);
  assert.equal(dated, false);
  assert.equal(job.postedAt, undefined);
});

test('an integer probe still spends no detail request', async () => {
  const provider = providerWithSpy();
  const job = {};
  const dated = await enrichUndatedPosting(provider, job, { maxPages: 1 });
  assert.equal(provider.calls, 0);
  assert.equal(dated, false);
});

test('an unbound scan still dates the posting from its detail page', async () => {
  const provider = providerWithSpy();
  const job = {};
  const dated = await enrichUndatedPosting(provider, job, {});
  assert.equal(provider.calls, 1);
  assert.equal(dated, true);
  assert.equal(job.postedAt, 1700000000000);
});
