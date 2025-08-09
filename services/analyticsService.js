import AsyncStorage from '@react-native-async-storage/async-storage';
import { memoize, debounce } from '../utils/performance';
import { logger } from '../utils/debugUtils';

const ANALYTICS_KEY = '@analytics_data';
const BATCH_KEY = '@analytics_batch';
const BATCH_SIZE = 10;
const BATCH_TIMEOUT = 30000; // 30 seconds

const getDefaultAnalytics = () => ({
  stats: {
    totalPosts: 0,
    totalCharacters: 0,
    successfulShares: 0,
    averageCharacters: 0,
  },
  events: [],
});

// Batch events for better performance
let eventBatch = [];
let batchTimeout = null;

const flushBatch = async () => {
  if (eventBatch.length === 0) return;
  
  try {
    const analytics = await getAnalytics();
    
    eventBatch.forEach(event => {
      analytics.events.push(event);
      
      if (event.type === 'post_generated') {
        analytics.stats.totalPosts += 1;
        analytics.stats.totalCharacters += event.contentLength;
      } else if (event.type === 'post_shared' && event.success) {
        analytics.stats.successfulShares += 1;
      }
    });
    
    // Calculate average characters
    if (analytics.stats.totalPosts > 0) {
      analytics.stats.averageCharacters = Math.round(
        analytics.stats.totalCharacters / analytics.stats.totalPosts
      );
    }
    
    await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
    eventBatch = [];
    logger.debug(`Flushed ${eventBatch.length} analytics events`);
  } catch (error) {
    logger.error('Error flushing analytics batch:', error);
  }
};

const debouncedFlush = debounce(flushBatch, 1000);

const addToBatch = (event) => {
  eventBatch.push(event);
  
  // Auto-flush when batch is full or after timeout
  if (eventBatch.length >= BATCH_SIZE) {
    flushBatch();
  } else {
    debouncedFlush();
  }
  
  // Set timeout to flush batch
  if (batchTimeout) clearTimeout(batchTimeout);
  batchTimeout = setTimeout(flushBatch, BATCH_TIMEOUT);
};

export const trackPostGeneration = (prompt, generatedContent) => {
  const event = {
    id: Date.now().toString(),
    type: 'post_generated',
    prompt: prompt.substring(0, 100), // Limit prompt length
    contentLength: generatedContent.length,
    timestamp: new Date().toISOString(),
  };
  
  addToBatch(event);
};

export const trackPostShare = async (platform, success) => {
  try {
    const analytics = await getAnalytics();
    const event = {
      id: Date.now().toString(),
      type: 'post_shared',
      platform,
      success,
      timestamp: new Date().toISOString(),
    };

    analytics.events.push(event);
    if (success) {
      analytics.stats.successfulShares += 1;
    }

    await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
  } catch (error) {
    console.error('Error tracking post share:', error);
  }
};

// Memoized analytics getter with cache invalidation
const _getAnalytics = async () => {
  try {
    const analyticsJson = await AsyncStorage.getItem(ANALYTICS_KEY);
    return analyticsJson ? JSON.parse(analyticsJson) : getDefaultAnalytics();
  } catch (error) {
    logger.error('Error loading analytics:', error);
    return getDefaultAnalytics();
  }
};

export const getAnalytics = memoize(_getAnalytics, () => 'analytics_cache');

// Clear cache when analytics are updated
export const invalidateAnalyticsCache = () => {
  getAnalytics.cache?.clear();
};

export const calculateAverageCharacters = async () => {
  try {
    const analytics = await getAnalytics();
    if (analytics.stats.totalPosts > 0) {
      analytics.stats.averageCharacters = Math.round(
        analytics.stats.totalCharacters / analytics.stats.totalPosts
      );
      await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
    }
    return analytics.stats.averageCharacters;
  } catch (error) {
    console.error('Error calculating average characters:', error);
    return 0;
  }
};