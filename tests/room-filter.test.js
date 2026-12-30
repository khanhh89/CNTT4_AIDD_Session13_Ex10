import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {parseMinCapacity} from '../src/roomFilter.js';
import {startServer} from './server-helper.js';

describe('parseMinCapacity', () => {
  it('accepts empty or whitespace input as no filter', () => {
    assert.deepEqual(parseMinCapacity(null), {valid: true, minCapacity: null, error: ''});
    assert.deepEqual(parseMinCapacity(''), {valid: true, minCapacity: null, error: ''});
    assert.deepEqual(parseMinCapacity('   '), {valid: true, minCapacity: null, error: ''});
  });

  it('parses positive integers', () => {
    assert.deepEqual(parseMinCapacity('8'), {valid: true, minCapacity: 8, error: ''});
    assert.deepEqual(parseMinCapacity(' 10 '), {valid: true, minCapacity: 10, error: ''});
  });

  it('rejects negative numbers, zero, decimals, and non-numeric strings', () => {
    for (const invalid of ['-5', '0', 'abc', '8abc', '8.5', '+8']) {
      const result = parseMinCapacity(invalid);
      assert.equal(result.valid, false, `expected ${invalid} to be invalid`);
      assert.equal(result.minCapacity, null);
      assert.ok(result.error.length > 0);
    }
  });
});

describe('GET /api/rooms capacity filter', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted or blank', async () => {
    const allRes = await server.api('/api/rooms?date=2027-03-15');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.length, 3);

    const blankRes = await server.api('/api/rooms?date=2027-03-15&minCapacity=');
    assert.equal(blankRes.status, 200);
    assert.equal(blankRes.body.length, 3);
  });

  it('filters rooms with capacity >= minCapacity and preserves bookedSlots', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.map((r) => ({name: r.name, capacity: r.capacity})),
      [
        {name: 'Phòng Trúc', capacity: 10},
        {name: 'Phòng Mai', capacity: 20},
      ],
    );
    const truc = res.body.find((r) => r.name === 'Phòng Trúc');
    assert.deepEqual(truc.bookedSlots, [{startTime: '13:30', endTime: '14:30'}]);
  });

  it('returns empty array when no room meets minCapacity', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=50');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  it('returns 400 with Vietnamese error for negative or non-numeric minCapacity', async () => {
    for (const bad of ['-3', '0', 'abc', '4.5', '+8', '1e2', '9007199254740992']) {
      const res = await server.api(`/api/rooms?date=2027-03-15&minCapacity=${encodeURIComponent(bad)}`);
      assert.equal(res.status, 400, `expected 400 for minCapacity=${bad}`);
      assert.equal(typeof res.body.error, 'string');
      assert.ok(res.body.error.length > 0);
    }
  });

  it('handles exact capacity boundaries and works without date parameter', async () => {
    const cap6 = await server.api('/api/rooms?date=2027-03-15&minCapacity=6');
    assert.equal(cap6.status, 200);
    assert.equal(cap6.body.length, 3);

    const cap10 = await server.api('/api/rooms?date=2027-03-15&minCapacity=10');
    assert.equal(cap10.status, 200);
    assert.deepEqual(
      cap10.body.map((r) => r.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );

    const cap20 = await server.api('/api/rooms?date=2027-03-15&minCapacity=20');
    assert.equal(cap20.status, 200);
    assert.deepEqual(
      cap20.body.map((r) => r.name),
      ['Phòng Mai'],
    );

    const cap21 = await server.api('/api/rooms?date=2027-03-15&minCapacity=21');
    assert.equal(cap21.status, 200);
    assert.deepEqual(cap21.body, []);

    const noDate = await server.api('/api/rooms?minCapacity=8');
    assert.equal(noDate.status, 200);
    assert.equal(noDate.body.length, 2);
  });

  it('rejects duplicate minCapacity query parameters with 400', async () => {
    const res = await server.api('/api/rooms?date=2027-03-15&minCapacity=8&minCapacity=abc');
    assert.equal(res.status, 400);
    assert.equal(typeof res.body.error, 'string');
    assert.ok(res.body.error.length > 0);
  });
});
