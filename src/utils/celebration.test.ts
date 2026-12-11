import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSoundFrequencyPlan,
  parseStoredSoundEnabled,
} from './sound';
import {
  createConfettiParticles,
  isPerfectMatchingSuccess,
  isPerfectQuizSuccess,
} from './celebration';

test('parseStoredSoundEnabled defaults to enabled and respects explicit mute flags', () => {
  assert.equal(parseStoredSoundEnabled(null), true);
  assert.equal(parseStoredSoundEnabled('true'), true);
  assert.equal(parseStoredSoundEnabled('1'), true);
  assert.equal(parseStoredSoundEnabled('false'), false);
  assert.equal(parseStoredSoundEnabled('0'), false);
});

test('getSoundFrequencyPlan produces distinct multi-step Web Audio plans with streak lift', () => {
  const correct1 = getSoundFrequencyPlan('correct', 1);
  const correct4 = getSoundFrequencyPlan('correct', 4);
  const wrong = getSoundFrequencyPlan('wrong');
  const complete = getSoundFrequencyPlan('complete');
  const perfect = getSoundFrequencyPlan('perfect');
  const timeup = getSoundFrequencyPlan('timeup');

  assert.equal(correct1.length, 2);
  assert.ok(correct4[0].frequency > correct1[0].frequency, 'streak raises chime pitch');
  assert.ok(wrong.length >= 2 && wrong[0].endFrequency! < wrong[0].frequency, 'wrong descends');
  assert.ok(complete.length >= 4, 'complete plays ascending major arpeggio');
  assert.ok(perfect.length > complete.length, 'perfect plays richer celebration fanfare');
  assert.equal(timeup.length, 2);
});

test('isPerfectMatchingSuccess and isPerfectQuizSuccess only trigger at 100% success', () => {
  assert.equal(isPerfectMatchingSuccess(12, 12, 100, 100), true);
  assert.equal(isPerfectMatchingSuccess(12, 12, 100, 96), true); // 100% accuracy, 1 hint used
  assert.equal(isPerfectMatchingSuccess(12, 12, 92, 95), false); // had wrong attempts
  assert.equal(isPerfectMatchingSuccess(11, 12, 100, 92), false); // incomplete round
  assert.equal(isPerfectMatchingSuccess(0, 0, 100, 0), false);

  assert.equal(isPerfectQuizSuccess(10, 10, 100), true);
  assert.equal(isPerfectQuizSuccess(9, 10, 90), false);
  assert.equal(isPerfectQuizSuccess(0, 0, 0), false);
});

test('createConfettiParticles generates valid multi-origin particles within viewport', () => {
  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const particles = createConfettiParticles(1280, 720, 90, seededRng);
  assert.equal(particles.length, 90);
  for (const p of particles) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    assert.ok(p.size > 0 && p.gravity > 0 && p.drag > 0.9 && p.drag < 1);
    assert.ok(p.color.startsWith('#'));
  }
});
