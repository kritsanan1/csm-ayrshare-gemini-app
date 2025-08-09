
import AsyncStorage from '@react-native-async-storage/async-storage';

const ANALYTICS_KEY = 'social_media_analytics';

export const trackPostGeneration = async (prompt, generatedContent) => {
  try {
    const analytics = await getAnalytics();
    const event = {
      id: Date.now().toString(),
      type: 'post_generated',
      prompt,
      contentLength: generatedContent.length,
      timestamp: new Date().toISOString(),
    };
    
    analytics.events.push(event);
    analytics.stats.totalPosts += 1;
    analytics.stats.totalCharacters += generatedContent.length;
    
    await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
  } catch (error) {
    console.error('Error tracking post generation:', error);
  }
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

export const getAnalytics = async () => {
  try {
    const analyticsJson = await AsyncStorage.getItem(ANALYTICS_KEY);
    return analyticsJson ? JSON.parse(analyticsJson) : {
      stats: {
        totalPosts: 0,
        totalCharacters: 0,
        successfulShares: 0,
        averageCharacters: 0,
      },
      events: [],
    };
  } catch (error) {
    console.error('Error loading analytics:', error);
    return {
      stats: {
        totalPosts: 0,
        totalCharacters: 0,
        successfulShares: 0,
        averageCharacters: 0,
      },
      events: [],
    };
  }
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
