// Bloom color roles: [token, light, dark, text-on token (for the label)]
export const colorRoles = [
  ['primary', '#6D3FE0', '#CFBCFF', 'on-primary'],
  ['on-primary', '#FFFFFF', '#3A0093', 'primary'],
  ['primary-container', '#E8DDFF', '#5225C7', 'on-primary-container'],
  ['on-primary-container', '#22005D', '#E8DDFF', 'primary-container'],
  ['secondary', '#6E5A86', '#D9BFF5', 'on-secondary'],
  ['secondary-container', '#EEDCFF', '#55426D', 'on-secondary-container'],
  ['tertiary', '#B5246E', '#FFB0CF', 'on-tertiary'],
  ['tertiary-container', '#FFD8E7', '#8E0052', 'on-tertiary-container'],
  ['error', '#BA1A1A', '#FFB4AB', 'on-error'],
  ['error-container', '#FFDAD6', '#93000A', 'on-error-container'],
  ['surface', '#FDF7FF', '#15121A', 'on-surface'],
  ['surface-container-low', '#F8F1FD', '#1D1A22', 'on-surface'],
  ['surface-container', '#F2EBF8', '#221E27', 'on-surface'],
  ['surface-container-high', '#ECE5F2', '#2C2832', 'on-surface'],
  ['surface-container-highest', '#E6DFEC', '#37333D', 'on-surface'],
  ['on-surface', '#1D1A22', '#E7E0EC', 'surface'],
  ['on-surface-variant', '#4A4456', '#CCC3D8', 'surface'],
  ['outline', '#7B7487', '#968EA2', 'surface'],
  ['outline-variant', '#CCC3D8', '#4A4456', 'on-surface'],
  ['inverse-surface', '#322F37', '#E7E0EC', 'inverse-on-surface'],
];

// "on" roles that are not shown as swatches themselves: [token, light, dark]
export const onColors = {
  'on-secondary': ['on-secondary', '#FFFFFF', '#3E2A55'],
  'on-tertiary': ['on-tertiary', '#FFFFFF', '#5E0038'],
  'on-error': ['on-error', '#FFFFFF', '#690005'],
  'on-error-container': ['on-error-container', '#410002', '#FFDAD6'],
  'on-secondary-container': ['on-secondary-container', '#27173F', '#EEDCFF'],
  'on-tertiary-container': ['on-tertiary-container', '#3E0021', '#FFD8E7'],
  'inverse-on-surface': ['inverse-on-surface', '#F5EEFA', '#322F37'],
};

export const sections = [
  ['buttons', 'Buttons'], ['icon-buttons', 'Icon buttons'], ['groups', 'Button groups'], ['fabs', 'FABs'], ['chips', 'Chips'], ['badges', 'Badges'],
  ['selection', 'Selection'], ['sliders', 'Sliders'], ['fields', 'Text fields'], ['search', 'Search'], ['menus', 'Menus'], ['tooltips', 'Tooltips'],
  ['progress', 'Progress'], ['dialogs', 'Dialogs & sheets'], ['snackbar', 'Snackbar'], ['tabs', 'Tabs'], ['lists', 'Lists'], ['cards', 'Cards'],
  ['shapes', 'Shapes'], ['color', 'Color'], ['type', 'Type'], ['motion', 'Motion'],
];
