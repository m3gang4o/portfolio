import { coffee, nap } from './activities';
import { BODY_WIDTH } from './character';
import { MACHINE_X } from './objects';

export const WORLD_WIDTH = 94;
export const WORLD_HEIGHT = 18;
export const WALK_SPEED = 8.5; // character cells per second
const STEP_LENGTH = 1.35;
export const TURN_TIME = 0.32;
const between = (a, b) => a + Math.random() * (b - a);
const rest = () => [{ pose: 'idle', duration: between(1.2, 3.8) }];

export function createResident() {
  return {
    x: 16, facing: 1, steps: rest(), index: 0, elapsed: 0, turning: 0,
    distance: 0, coffeeIn: 4, blinkIn: 1.6, glance: 0, activity: 'rest',
  };
}

function begin(actor, activity, steps) {
  Object.assign(actor, { activity, steps, index: 0, elapsed: 0, turning: 0 });
}

function choose(actor, station) {
  if (station && actor.coffeeIn <= 0) {
    begin(actor, 'coffee', coffee);
  } else if (actor.activity === 'walk') {
    const sleepy = Math.random() < 0.16;
    begin(actor, sleepy ? 'nap' : 'rest', sleepy ? nap : rest());
  } else {
    const limit = (station ? MACHINE_X : WORLD_WIDTH) - BODY_WIDTH - 2;
    const target = actor.x < limit / 2 ? between(limit / 2, limit) : between(2, limit / 2);
    begin(actor, 'walk', [{ pose: 'walk', to: target }]);
  }
}

export function advance(actor, dt, station) {
  actor.coffeeIn -= dt;
  actor.blinkIn -= dt;
  actor.glance = Math.max(0, actor.glance - dt);
  if (actor.blinkIn <= -0.16) actor.blinkIn = between(2.1, 4.7);
  const step = actor.steps[actor.index];
  if (step.to !== undefined) {
    const delta = step.to - actor.x;
    const direction = Math.sign(delta);
    if (direction && direction !== actor.facing) {
      actor.turning += dt;
      if (actor.turning < TURN_TIME) return;
      actor.facing = direction;
      actor.turning = 0;
    }
    const travel = Math.min(Math.abs(delta), WALK_SPEED * dt);
    actor.x += direction * travel;
    actor.distance += travel;
    if (travel < Math.abs(delta)) return;
    actor.x = step.to;
  } else {
    actor.elapsed += dt;
    if (actor.elapsed < step.duration) return;
  }
  actor.elapsed = 0;
  actor.index++;
  if (actor.index === actor.steps.length) {
    if (actor.activity === 'coffee') actor.coffeeIn = between(27, 55);
    choose(actor, station);
  }
}

// A new stretch of page can have a different free walking distance.
export function enterLedge(actor, station) {
  if (station && actor.activity !== 'coffee') {
    const limit = MACHINE_X - BODY_WIDTH - 2;
    actor.x = Math.min(actor.x, limit);
    if (actor.steps[actor.index].to > limit) actor.steps[actor.index].to = limit;
  }
}

export function appearance(actor) {
  const step = actor.steps[actor.index];
  let pose = step.pose;
  if (actor.turning) pose = 'turn';
  else if (pose === 'idle' || pose === 'brew') {
    if (actor.blinkIn < 0) pose = 'blink';
    else if (actor.glance || (actor.elapsed > 0.7 && actor.elapsed < 1.5)) pose = 'look';
    else pose = 'idle';
  }
  return { pose, beat: Math.floor(actor.distance / STEP_LENGTH) % 4, step };
}
