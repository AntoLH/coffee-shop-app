import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Image } from 'react-native';
import { SCREENS } from '../../constants';
import AppText from '../../components/common/AppText';
import { colors } from '../../theme';

// logo de la cafeteria
const logo = require('../../../assets/logo.png');

export default function SplashScreen({ navigation }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    // animacion de entrada
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => navigation.replace(SCREENS.LOGIN), 1600);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity, transform: [{ translateY }] }]}>
        <Image source={logo} style={styles.logo} resizeMode="contain" />
        <AppText variant="body2" color={colors.textInverse + '80'} style={styles.tagline}>
          Sistema de gestión
        </AppText>
      </Animated.View>

      <Animated.View style={[styles.versionRow, { opacity }]}>
        <AppText variant="caption" color={colors.textInverse + '55'}>Segundo Parcial</AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  content: { alignItems: 'center', gap: 12 },
  logo: { width: 120, height: 120 },
  tagline: { letterSpacing: 0.3 },
  versionRow: { position: 'absolute', bottom: 40 },
});
