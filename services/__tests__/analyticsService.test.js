
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  trackPostGeneration,
  trackPostShare,
  getAnalytics,
  calculateAverageCharacters,
} from '../analyticsService';

describe('Analytics Service', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  describe('trackPostGeneration', () => {
    it('should track post generation successfully', async () => {
      const prompt = 'Test prompt';
      const generatedContent = 'Test generated content with some length';

      await trackPostGeneration(prompt, generatedContent);

      const analytics = await getAnalytics();
      expect(analytics.stats.totalPosts).toBe(1);
      expect(analytics.stats.totalCharacters).toBe(generatedContent.length);
      expect(analytics.events).toHaveLength(1);
      expect(analytics.events[0].type).toBe('post_generated');
      expect(analytics.events[0].prompt).toBe(prompt);
    });

    it('should handle errors gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      AsyncStorage.setItem.mockRejectedValue(new Error('Storage error'));

      await trackPostGeneration('test', 'test content');

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error tracking post generation:',
        expect.any(Error)
      );
    });
  });

  describe('trackPostShare', () => {
    it('should track successful post share', async () => {
      await trackPostShare('twitter', true);

      const analytics = await getAnalytics();
      expect(analytics.stats.successfulShares).toBe(1);
      expect(analytics.events[0].type).toBe('post_shared');
      expect(analytics.events[0].platform).toBe('twitter');
      expect(analytics.events[0].success).toBe(true);
    });

    it('should track failed post share', async () => {
      await trackPostShare('facebook', false);

      const analytics = await getAnalytics();
      expect(analytics.stats.successfulShares).toBe(0);
      expect(analytics.events[0].success).toBe(false);
    });
  });

  describe('calculateAverageCharacters', () => {
    it('should calculate average characters correctly', async () => {
      await trackPostGeneration('prompt1', 'content1'); // 8 chars
      await trackPostGeneration('prompt2', 'content22'); // 9 chars
      
      const average = await calculateAverageCharacters();
      expect(average).toBe(9); // Math.round((8 + 9) / 2)
    });

    it('should return 0 for no posts', async () => {
      const average = await calculateAverageCharacters();
      expect(average).toBe(0);
    });
  });
});
