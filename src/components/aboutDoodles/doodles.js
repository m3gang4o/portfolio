import cat from './art/cat.webp';
import bunny from './art/bunny.webp';
import laptop from './art/laptop.webp';
import redPanda from './art/red-panda.webp';
import pencilPaths from './art/strokes.json';

// Artwork, pencil paths, and moving parts share a 100 × 100 drawing surface.
// Scroll ranges are fractions of viewport height, measured at the top of each doodle.
// For compact layouts, position the drawing beside a heading or in a section gap.
export const doodles = [
  {
    id: 'cat', section: 'story', image: cat,
    side: 'left', top: '12%', gap: '3.8vw', size: 119, rotation: -7,
    compact: { side: 'right', inset: '4%', top: '-2px', size: 55 },
    scroll: [0.97, 0.64],
    details: [
      'M21 49 Q30 42 39 52 Q38 59 29 58 Q23 57 21 49',
      'M53 54 Q61 46 73 47 Q72 56 62 59 Q56 60 53 54',
      'M45 63 Q48 60 54 63 Q50 68 45 64',
      'M30 66 Q48 76 67 68',
    ],
    motion: {
      // Cock the head just above the shoulders.
      part: 'M0 0 H100 V65 Q83 64 75 67 Q53 76 30 68 L0 62 Z',
      pivot: '50% 69%', duration: 600,
      poses: ['rotate(0deg)', 'rotate(-5deg)', 'rotate(-4deg)', 'rotate(0deg)'],
    },
  },
  {
    id: 'bunny', section: 'story', image: bunny,
    side: 'right', top: '65%', gap: '5.4vw', size: 96, rotation: 5,
    compact: { side: 'left', inset: '13%', top: 'calc(100% + 2px)', size: 41 },
    scroll: [0.94, 0.64],
    details: [
      'M53 13 Q47 23 44 31',
      'M74 26 Q69 31 67 40 L74 50',
      'M19 56 l3 3 M45 61 l4 2 M26 65 l8 4 M33 65 l-6 4',
      'M21 78 Q37 87 58 79',
    ],
    motion: {
      part: 'M18 0 H85 V27 L74 34 Q56 39 44 33 L21 35 Z',
      pivot: '48% 34%', duration: 490,
      poses: ['rotate(0deg)', 'rotate(4deg)', 'rotate(-2deg)', 'rotate(2deg)', 'rotate(0deg)'],
    },
  },
  {
    id: 'laptop', section: 'contact', image: laptop,
    side: 'left', top: '5%', gap: '5vw', size: 124, rotation: 5,
    compact: { side: 'right', inset: '9%', top: '-47px', size: 44 },
    scroll: [0.98, 0.66],
    details: [
      'M23 52 Q18 51 18 46 L18 26 Q18 16 29 15 Q52 11 72 14 Q81 15 81 26 L81 47 Q81 53 72 53 Q40 56 23 52',
      'M62 38 l5 4 l-3 4 Z M16 60 Q47 63 84 59',
      'M20 68 L79 67 M17 75 L82 74 M35 89 Q34 80 41 80 L62 80 L65 88 Z',
    ],
    motion: {
      part: 'M0 0 H100 V59 Q50 63 0 60 Z',
      pivot: '50% 60%', duration: 640,
      poses: ['scaleY(1)', 'scaleY(.92)', 'scaleY(1.02)', 'scaleY(1)'],
    },
  },
  {
    id: 'red-panda', section: 'contact', image: redPanda,
    side: 'right', top: '62%', gap: '3.4vw', size: 112, rotation: -4,
    compact: { side: 'left', inset: '8%', top: 'calc(100% + 8px)', size: 54 },
    scroll: [0.98, 0.72],
    details: [
      'M12 19 Q18 18 22 22 L14 30 Z M58 17 L67 12 L65 26 Z',
      'M26 34 Q29 30 33 30 M48 29 Q52 28 55 31',
      'M31 40 l2 -1 M51 38 l2 -1 M40 43 Q43 41 45 43 L43 46 L40 49 M43 46 L46 49',
      'M22 57 Q38 61 56 55 M72 55 Q84 51 95 60 M69 69 Q81 68 90 78',
    ],
    motion: {
      // Follow the outside of the haunch so only the ringed tail swishes.
      part: 'M76 40 H100 V97 H61 L63 93 Q70 88 65 73 Z',
      pivot: '65% 85%', duration: 660,
      poses: ['rotate(0deg)', 'rotate(6deg)', 'rotate(-3deg)', 'rotate(0deg)'],
    },
  },
];

export function drawingStrokes(doodle) {
  const { outline, shading } = pencilPaths[doodle.id];
  const [inkEnd, colorStart] = doodle.stages || [0.38, 0.58];
  const detailTime = (colorStart - inkEnd) / doodle.details.length;
  return [
    { path: outline, width: 3.2, from: 0, to: inkEnd },
    ...doodle.details.map((path, index) => ({
      path, width: 5, from: inkEnd + detailTime * index, to: inkEnd + detailTime * (index + 1),
    })),
    { path: shading, width: 12, from: colorStart, to: 1 },
  ];
}
