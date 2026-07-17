import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { borderRadius } from '../../theme/spacing';

const SIZES = { xs: 24, sm: 32, md: 44, lg: 60, xl: 80 };
const FONT_SIZES = { xs: 10, sm: 12, md: 16, lg: 22, xl: 30 };

const SEED_COLORS = [
  colors.primary, colors.accent, colors.info, colors.success, colors.warning,
];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getSeedColor(name = '') {
  const code = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return SEED_COLORS[code % SEED_COLORS.length];
}

export default function AppAvatar({ uri, name = '', size = 'md', onPress, style }) {
  const dim = SIZES[size] ?? SIZES.md;
  const fontSize = FONT_SIZES[size] ?? FONT_SIZES.md;
  const bg = getSeedColor(name);

  const circle = {
    width: dim,
    height: dim,
    borderRadius: dim / 2,
  };

  const content = uri ? (
    <Image source={{ uri }} style={[circle, styles.image]} />
  ) : (
    <View style={[circle, styles.initials, { backgroundColor: bg }]}>
      <AppText style={{ fontSize, fontWeight: '700', color: colors.textInverse }}>
        {getInitials(name)}
      </AppText>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={[circle, style]} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={[circle, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  initials: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
