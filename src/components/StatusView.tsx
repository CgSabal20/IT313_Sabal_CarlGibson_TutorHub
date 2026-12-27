import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { PrimaryButton } from './PrimaryButton';

type StatusViewProps = {
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string | null;
  onRetry?: () => void;
};

export const StatusView: React.FC<StatusViewProps> = ({
  loading,
  error,
  emptyMessage,
  onRetry,
}) => {
  if (loading) {
    return (
      <View style={styles.container} testID="status-loading">
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading tutoring sessions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container} testID="status-error">
        <Text style={styles.errorTitle}>Unable to Load Data</Text>
        <Text style={styles.errorText}>{error}</Text>
        {onRetry && (
          <PrimaryButton
            title="Retry"
            onPress={onRetry}
            style={styles.retryButton}
          />
        )}
      </View>
    );
  }

  if (emptyMessage) {
    return (
      <View style={styles.container} testID="status-empty">
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    minWidth: 120,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
});
