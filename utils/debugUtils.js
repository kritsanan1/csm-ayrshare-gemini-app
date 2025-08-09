
export const logger = {
  debug: (message, data = null) => {
    if (__DEV__) {
      console.log(`🐛 [DEBUG] ${message}`, data || '');
    }
  },
  
  info: (message, data = null) => {
    if (__DEV__) {
      console.info(`ℹ️ [INFO] ${message}`, data || '');
    }
  },
  
  warn: (message, data = null) => {
    if (__DEV__) {
      console.warn(`⚠️ [WARN] ${message}`, data || '');
    }
  },
  
  error: (message, error = null) => {
    if (__DEV__) {
      console.error(`❌ [ERROR] ${message}`, error || '');
    }
  },
  
  performance: (label, fn) => {
    if (__DEV__) {
      const start = Date.now();
      const result = fn();
      const end = Date.now();
      console.log(`⏱️ [PERFORMANCE] ${label}: ${end - start}ms`);
      return result;
    }
    return fn();
  }
};

export const validateEnvVars = () => {
  const requiredVars = ['GEMINI_API_KEY', 'AYRSHARE_API_KEY'];
  const missing = [];
  
  requiredVars.forEach(varName => {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  });
  
  if (missing.length > 0) {
    logger.error('Missing required environment variables:', missing);
    return false;
  }
  
  logger.info('All required environment variables are present');
  return true;
};

export const debugAsyncStorage = {
  logAll: async () => {
    if (__DEV__) {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const keys = await AsyncStorage.getAllKeys();
        const stores = await AsyncStorage.multiGet(keys);
        
        console.group('📱 AsyncStorage Contents');
        stores.forEach(([key, value]) => {
          console.log(`${key}:`, JSON.parse(value || 'null'));
        });
        console.groupEnd();
      } catch (error) {
        logger.error('Error reading AsyncStorage:', error);
      }
    }
  },
  
  clear: async () => {
    if (__DEV__) {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.clear();
        logger.info('AsyncStorage cleared');
      } catch (error) {
        logger.error('Error clearing AsyncStorage:', error);
      }
    }
  }
};

export const memoryUsage = () => {
  if (__DEV__ && global.performance && global.performance.memory) {
    const memory = global.performance.memory;
    logger.debug('Memory Usage:', {
      used: `${Math.round(memory.usedJSHeapSize / 1024 / 1024)} MB`,
      total: `${Math.round(memory.totalJSHeapSize / 1024 / 1024)} MB`,
      limit: `${Math.round(memory.jsHeapSizeLimit / 1024 / 1024)} MB`
    });
  }
};

export const networkLogger = {
  logRequest: (url, method = 'GET', body = null) => {
    if (__DEV__) {
      logger.debug(`🌐 Network Request: ${method} ${url}`, body);
    }
  },
  
  logResponse: (url, status, data = null) => {
    if (__DEV__) {
      const emoji = status >= 200 && status < 300 ? '✅' : '❌';
      logger.debug(`${emoji} Network Response: ${status} ${url}`, data);
    }
  }
};
