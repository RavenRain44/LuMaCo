import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestContacts } from '../src/lib/contactSuggestions.ts';

test('excludes saved contacts, own accounts, automated and invalid addresses', () => {
  const attendees = [' Saved@example.com ', 'me@example.com', 'no-reply@example.com', 'bad', 'a,b@example.com']
    .map(email => ({ email, name: null }));
  assert.deepEqual(suggestContacts([{ attendees }, { attendees: null }], ['saved@example.com', 'ME@example.com', null]), []);
});

test('counts once per event, fills missing names and breaks ties by recency', () => {
  const a = { email: 'A@example.com', name: null };
  const b = { email: 'b@example.com', name: 'B' };
  const c = { email: 'c@example.com', name: 'C' };
  assert.deepEqual(suggestContacts([
    { attendees: [c, a, { ...a, email: 'a@example.com' }] },
    { attendees: [b, { ...a, name: 'Alice' }, { ...c, response: 'declined' }] },
  ], []), [
    { email: 'a@example.com', name: 'Alice', count: 2 },
    { ...c, count: 1 },
    { ...b, count: 1 },
  ]);
});
