import { MACHINE_X } from './objects';

// Positions use character cells. The right hand meets the cup at the dock.
const dock = MACHINE_X + 2 - 17;
export const coffee = [
  { pose: 'walk', to: dock },
  { pose: 'reach', duration: 0.65 },
  { pose: 'brew', duration: 2.5, pouring: true },
  { pose: 'lift', duration: 0.65, cup: 'lift' },
  { pose: 'carry', to: 15, cup: 'hand' },
  { pose: 'sip', duration: 2.2, cup: 'sip' },
  { pose: 'carry', to: dock, cup: 'hand' },
  { pose: 'lift', duration: 0.65, cup: 'lower' },
  { pose: 'idle', duration: 0.6 },
];

export const nap = [
  { pose: 'sit', duration: 1.2 },
  { pose: 'sleep', duration: 3.6 },
  { pose: 'sit', duration: 0.7 },
];
