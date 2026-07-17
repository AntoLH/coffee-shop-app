import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export const layout = {
  screenWidth: SCREEN_W,
  screenHeight: SCREEN_H,
  isWeb: Platform.OS === 'web',
  isTablet: SCREEN_W >= 768,

  maxContentWidth: 640,
  maxModalWidth: 480,
  maxFormWidth: 420,

  headerHeight: 64,

  hPad: 20,
  vPad: 24,
  cardPad: 16,

  gridCols: SCREEN_W >= 768 ? 3 : 2,
};
