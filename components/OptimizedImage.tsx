
import React, { useState, useCallback } from 'react';
import { Image, View, ActivityIndicator, StyleSheet } from 'react-native';
import { optimizeImageUri } from '../utils/performance';
import { logger } from '../utils/debugUtils';

interface OptimizedImageProps {
  source: { uri: string } | number;
  style?: any;
  width?: number;
  height?: number;
  quality?: number;
  placeholder?: React.ReactNode;
  onLoad?: () => void;
  onError?: (error: any) => void;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  source,
  style,
  width = 400,
  height,
  quality = 0.8,
  placeholder,
  onLoad,
  onError,
  ...props
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const optimizedSource = React.useMemo(() => {
    if (typeof source === 'number') return source;
    
    return {
      ...source,
      uri: optimizeImageUri(source.uri, width, quality)
    };
  }, [source, width, quality]);

  const handleLoad = useCallback(() => {
    setLoading(false);
    setError(false);
    onLoad?.();
    logger.debug('Image loaded successfully');
  }, [onLoad]);

  const handleError = useCallback((err: any) => {
    setLoading(false);
    setError(true);
    onError?.(err);
    logger.error('Image loading failed:', err);
  }, [onError]);

  const imageStyle = [
    style,
    width && { width },
    height && { height },
    loading && styles.loading
  ];

  return (
    <View style={[styles.container, style]}>
      <Image
        {...props}
        source={optimizedSource}
        style={imageStyle}
        onLoad={handleLoad}
        onError={handleError}
        resizeMode="cover"
      />
      
      {loading && (
        <View style={styles.loadingOverlay}>
          {placeholder || <ActivityIndicator size="small" color="#666" />}
        </View>
      )}
      
      {error && (
        <View style={styles.errorOverlay}>
          <View style={styles.errorPlaceholder} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  loading: {
    opacity: 0,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
