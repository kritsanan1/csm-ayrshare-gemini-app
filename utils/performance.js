
import { logger } from './debugUtils';

// Memoization utility
export const memoize = (fn, getKey = (...args) => JSON.stringify(args)) => {
  const cache = new Map();
  
  return (...args) => {
    const key = getKey(...args);
    
    if (cache.has(key)) {
      logger.debug('Cache hit for:', key);
      return cache.get(key);
    }
    
    const result = fn(...args);
    cache.set(key, result);
    logger.debug('Cache miss for:', key);
    
    // Limit cache size to prevent memory leaks
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    
    return result;
  };
};

// Debounce utility for input optimization
export const debounce = (func, wait) => {
  let timeout;
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle utility for scroll events
export const throttle = (func, limit) => {
  let inThrottle;
  
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Lazy loading utility
export const createLazyComponent = (importFunc) => {
  return React.lazy(() => {
    return importFunc().catch(err => {
      logger.error('Lazy component loading failed:', err);
      // Return a fallback component
      return {
        default: () => React.createElement('div', null, 'Failed to load component')
      };
    });
  });
};

// Bundle size analyzer
export const analyzeBundleSize = () => {
  if (__DEV__) {
    const startTime = performance.now();
    
    setTimeout(() => {
      const loadTime = performance.now() - startTime;
      logger.performance('Bundle load time', () => loadTime);
    }, 0);
  }
};

// Image optimization helper
export const optimizeImageUri = (uri, width = 400, quality = 0.8) => {
  if (!uri) return uri;
  
  // For external images, you might want to use a CDN service
  if (uri.startsWith('http')) {
    return `${uri}?w=${width}&q=${Math.round(quality * 100)}`;
  }
  
  return uri;
};

// Memory cleanup helper
export const cleanupMemory = () => {
  if (global.gc && __DEV__) {
    global.gc();
    logger.debug('Memory garbage collection triggered');
  }
};

// Component update optimizer
export const shouldComponentUpdate = (prevProps, nextProps, keys = []) => {
  if (keys.length === 0) {
    return JSON.stringify(prevProps) !== JSON.stringify(nextProps);
  }
  
  return keys.some(key => prevProps[key] !== nextProps[key]);
};
