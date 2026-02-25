export const colors = {
  // Pastel palette inspired by the reference design
  lavender: '#C9B8E8',
  lavenderLight: '#EDE7F6',
  softPink: '#F4D7D7',
  softPinkLight: '#FDF0F0',
  beige: '#E8DDD0',
  beigeLight: '#F5F0EA',
  softBlue: '#D4E4F7',
  softBlueLight: '#EDF4FC',
  mint: '#C8E6D4',
  mintLight: '#E8F5EE',

  // Core UI colors
  background: '#FAF9F7',
  foreground: '#1A1A1A',
  card: '#FFFFFF',
  cardForeground: '#1A1A1A',
  muted: '#F3F1EE',
  mutedForeground: '#8E8E93',
  border: '#ECECEC',
  primary: '#2D2D2D',
  primaryForeground: '#FFFFFF',
  destructive: '#E5584F',
  success: '#4CAF7D',

  // Session slot colors (accent)
  morning: '#F5A623',
  morningBg: '#FFF3E0',
  noon: '#5B8DEF',
  noonBg: '#E8F0FE',
  evening: '#9B7FD4',
  eveningBg: '#F0EAFA',

  // Dark bar / tab bar
  tabBar: '#2D2D2D',
  tabBarInactive: '#999999',
  tabBarActive: '#FFFFFF',

  // Grays
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
} as const;

// Session card pastel fill colors
export const slotCardColors = {
  morning: colors.beige,
  noon: colors.softBlue,
  evening: colors.lavender,
} as const;

export const slotCardBgColors = {
  morning: colors.beigeLight,
  noon: colors.softBlueLight,
  evening: colors.lavenderLight,
} as const;

export const slotColors = {
  morning: colors.morning,
  noon: colors.noon,
  evening: colors.evening,
} as const;

export const slotLabels = {
  morning: 'Morgens',
  noon: 'Mittags',
  evening: 'Abends',
} as const;

export const slotIcons = {
  morning: 'sun.max.fill',
  noon: 'sun.min.fill',
  evening: 'moon.fill',
} as const;

export const slotSubtitles = {
  morning: '5 Min. Morgen-Dump',
  noon: '5 Min. Mittags-Dump',
  evening: '5 Min. Abend-Dump',
} as const;
