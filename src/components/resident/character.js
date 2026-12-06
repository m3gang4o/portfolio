// One character per cell. The sprout, body, arms and boots share a 21 × 17 grid.
export const BODY_WIDTH = 21;
export const BODY_HEIGHT = 17;

export const moss = {
  '@': '#203326', '#': '#344d38', '%': '#536d47', '+': '#859962',
  '8': '#718a56', 'M': '#8da575', '*': '#a3b787',
  default: '#4a6044',
};

const crown = [
  ' ##         ###',
  ' #%8#    ##M8#',
  '  #%8#  #M8%#',
  '     #%#%#',
];
const body = [
  '     ######',
  '   ##+MMMMM##',
  '  #%88MMMMM**#',
  '  #%88MMMMMMM#',
  '  #%88MMMMM*M#',
  '  #%%88MMMMMM#',
  '   #%%888MMM#',
  '   #%%%8888%#',
  '    #%%%%%%#',
  '     ######',
];

// The near and far limbs pass each other, plant and push off over four beats.
const strides = [
  { back: [' ##', '#%#'], near: ['#%#', ' ##'], feet: ['     ##  %%', '    ##    %%', '  @###    %%%#'] },
  { back: [' ##', ' #%#'], near: ['##', '#%#'], feet: ['      ## %%', '     ### %%', '         %%##'] },
  { back: ['  ##', '  #%#'], near: [' ##', '  #%#'], feet: ['     %%  ##', '    %%    ##', '  %%%%    @###'] },
  { back: [' ##', ' ##'], near: [' ##', ' #%#'], feet: ['      %% ##', '      %%%##', '         @###'] },
];

export function characterArt(pose, beat, facing) {
  const grid = Array.from({ length: BODY_HEIGHT }, () => Array(BODY_WIDTH).fill(' '));
  function stamp(rows, x, y) {
    rows.forEach((row, j) => Array.from(row).forEach((ch, i) => {
      if (ch !== ' ') grid[y + j][x + i] = ch;
    }));
  }

  const walking = pose === 'walk' || pose === 'carry';
  const sitting = pose === 'sit' || pose === 'sleep';
  const stride = strides[beat % strides.length];
  const bob = sitting ? 2 : (walking && beat % 2 === 0 ? 1 : 0);
  stamp(crown, 3, bob);
  stamp(body, 2, 4 + bob);

  const eyeX = pose === 'turn' ? 7 : pose === 'look' ? 8 : 10;
  const eye = pose === 'blink' || pose === 'sleep' ? '-' : '@';
  grid[7 + bob].splice(eyeX - 1, 6, ' ', eye, ' ', ' ', eye, ' ');
  grid[9 + bob][eyeX + 2] = pose === 'sip' ? 'o' : 'u';

  stamp(walking ? stride.back : [' ##', ' #%#'], 2, 10 + bob);
  if (pose === 'reach') {
    stamp(['   #%#', ' #%#', '##'], 14, 8);
  } else if (['lift', 'carry', 'sip'].includes(pose)) {
    stamp(['##%%##'], 13, (pose === 'sip' ? 9 : 11) + bob);
  } else {
    stamp(walking ? stride.near : ['##', '#%#'], 15, 10 + bob);
  }
  stamp(sitting ? ['    ###%#  ##%#'] : walking ? stride.feet :
    ['     ##   ##', '     %#   %#', '    ###   ####'], 2, sitting ? 16 : 14);

  return grid.map(row => (facing < 0 ? row.reverse() : row).join(''));
}
