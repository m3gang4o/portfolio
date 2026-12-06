import { appearance, TURN_TIME, WORLD_HEIGHT, WORLD_WIDTH } from './behavior';
import { BODY_WIDTH, characterArt, moss } from './character';
import { CUP_ON_TRAY, cup, drips, enamel, machine, MACHINE_X, steam } from './objects';

const atlas = new Map();
const cellWidth = 8;
const cellHeight = 10;

// Rasterize actual monospace glyphs once per pose. Position can then change
// independently of the discrete gait, without rebuilding any DOM or text.
function stamp(ctx, key, makeRows, palette, x, y) {
  let tile = atlas.get(key);
  if (!tile) {
    const rows = makeRows();
    tile = document.createElement('canvas');
    tile.width = Math.max(...rows.map(row => row.length)) * cellWidth;
    tile.height = rows.length * cellHeight;
    const ink = tile.getContext('2d');
    ink.font = 'bold 14px Menlo, Consolas, monospace';
    rows.forEach((row, j) => Array.from(row).forEach((ch, i) => {
      if (ch === ' ') return;
      ink.fillStyle = palette[ch] || palette.default;
      ink.fillText(ch, i * cellWidth, j * cellHeight + 9);
    }));
    atlas.set(key, tile);
  }
  ctx.drawImage(tile, x, y, tile.width / cellWidth, tile.height / cellHeight);
}

function cupPosition(actor, step, pose, beat) {
  const progress = Math.min(1, actor.elapsed / (step.duration || 1));
  const grip = actor.facing > 0 ? 17 : BODY_WIDTH - 17 - 5;
  const hand = { x: actor.x + grip, y: 10 + (pose === 'carry' && beat % 2 === 0 ? 1 : 0) };
  if (step.cup === 'hand') {
    // Move the cup across the body as the courier turns with both hands.
    if (actor.turning) hand.x -= actor.facing * 18 * actor.turning / TURN_TIME;
    return hand;
  }
  if (step.cup === 'sip') {
    const lift = Math.min(1, progress * 5, (1 - progress) * 5);
    return { x: hand.x - actor.facing * 4 * lift, y: hand.y - 2 * lift };
  }
  const lift = step.cup === 'lift' ? progress : step.cup === 'lower' ? 1 - progress : 0;
  return { x: CUP_ON_TRAY.x + (hand.x - CUP_ON_TRAY.x) * lift, y: CUP_ON_TRAY.y - 2 * lift };
}

export function paint(canvas, actor, station, still) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / WORLD_WIDTH, 0, 0, canvas.height / WORLD_HEIGHT, 0, 0);
  ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  const { pose, beat, step } = still ? { pose: 'idle', beat: 0, step: {} } : appearance(actor);
  const phase = Math.floor(actor.elapsed * 4 + actor.distance / 2) % 3;
  if (station) {
    stamp(ctx, 'machine', () => machine, enamel, MACHINE_X, 5);
    const lamp = step.pouring ? '*' : 'o';
    stamp(ctx, 'switch' + lamp, () => [lamp], enamel, MACHINE_X + 2, 8);
    if (step.pouring) stamp(ctx, 'drip' + phase, () => drips[phase], enamel, MACHINE_X + 4, 10);
  }
  stamp(ctx, [pose, beat, actor.facing].join('/'), () => characterArt(pose, beat, actor.facing),
    moss, actor.x, 0);
  if (station || step.cup) {
    const mug = cupPosition(actor, step, pose, beat);
    stamp(ctx, 'cup', () => cup, enamel, mug.x, mug.y);
    if (step.pouring || step.cup) {
      stamp(ctx, 'steam' + phase, () => steam[phase], enamel, mug.x, mug.y - 2);
    }
  }
}
