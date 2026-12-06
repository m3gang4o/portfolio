import { advance, appearance, createResident, enterLedge, WORLD_WIDTH } from './behavior';
import { BODY_HEIGHT, BODY_WIDTH, characterArt } from './character';
import { coffee } from './activities';
import { MACHINE_X } from './objects';

test('the courier docks, brews, carries one cup away and returns to the same dock', () => {
  const actor = createResident();
  const phases = [];
  const carrying = new Set();
  for (let frame = 0; frame < 1800; frame++) {
    advance(actor, 1 / 30, true);
    if (actor.activity === 'coffee') {
      const { step, beat, pose } = appearance(actor);
      if (phases.at(-1) !== step) phases.push(step);
      if (pose === 'carry') carrying.add(actor.facing + '/' + beat);
      if (step.pouring || step.cup === 'lower') expect(actor.x).toBe(coffee[0].to);
    } else if (phases.length) break;
  }
  expect(phases).toEqual(coffee);
  expect(carrying.size).toBe(8);
  expect(actor.coffeeIn).toBeGreaterThan(0);
});

test('an ongoing walk fits a newly visible ledge and keeps its gait', () => {
  const actor = createResident();
  Object.assign(actor, { x: 60, distance: 33, activity: 'walk',
    steps: [{ pose: 'walk', to: WORLD_WIDTH - BODY_WIDTH }] });
  enterLedge(actor, true);
  expect(actor.x + BODY_WIDTH).toBeLessThan(MACHINE_X);
  expect(actor.steps[0].to + BODY_WIDTH).toBeLessThan(MACHINE_X);
  expect(actor.distance).toBe(33);
});

test('all character poses use printable ASCII on a single reversible grid', () => {
  for (const pose of ['idle','look','blink','walk','turn','reach','lift','carry','sip','sit','sleep']) {
    for (let beat = 0; beat < 4; beat++) {
      const right = characterArt(pose, beat, 1);
      const left = characterArt(pose, beat, -1);
      expect(right).toHaveLength(BODY_HEIGHT);
      expect(right.every(row => row.length === BODY_WIDTH && /^[ -~]+$/.test(row))).toBe(true);
      expect(left).toEqual(right.map(row => [...row].reverse().join('')));
    }
  }
});
