import React from 'react';
import AppEmptyState from './AppEmptyState';
import { colors } from '../../theme/colors';

// variante de AppEmptyState para errores
export default function AppErrorState({
  title = 'Algo salió mal',
  subtitle = 'Por favor intenta nuevamente',
  onRetry,
  retryLabel = 'Intentar de nuevo',
  icon = 'alert-circle-outline',
  style,
}) {
  return (
    <AppEmptyState
      icon={icon}
      iconColor={colors.error}
      title={title}
      subtitle={subtitle}
      actionLabel={onRetry ? retryLabel : undefined}
      onAction={onRetry}
      style={style}
    />
  );
}
