// The open left bay holds the cup. The column on the right holds the boiler.
export const MACHINE_X = 74;
export const CUP_ON_TRAY = { x: MACHINE_X + 2, y: 12 };
export const machine = [
  '   ___________',
  '  /##########/|',
  ' |%+++++|0:0|#|',
  ' | _____|___|#|',
  '    [_]   |%|#|',
  '          |%|#|',
  '          |%|#|',
  '          |%|#|',
  '          |%|#|',
  ' [========|_|#|',
  '  ##       ###',
];
export const cup = ['|**|)', '(__)'];
export const steam = [[' .', '  ~'], ['  ~', ' .'], [' .', ' ~']];
export const drips = [['.', ' '], [' ', ':'], [':', '.']];
export const enamel = {
  '#': '#50604f', '%': '#788678', '+': '#9ba89a', '0': '#556851',
  '*': '#b0bd99', '.': '#79866f', '~': '#879681', ':': '#7b7659',
  default: '#546250',
};
