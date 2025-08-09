import { SocialMediaApi } from 'social-media-api';
import { AYRSHARE_API_KEY } from '@env';

const AYRSHARE_BASE_URL = 'https://app.ayrshare.com/api';

export const postToSocialMedia = async (content, platforms = ['twitter']) => {
  try {
    const response = await fetch(`${AYRSHARE_BASE_URL}/post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AYRSHARE_API_KEY}`,
      },
      body: JSON.stringify({
        post: content,
        platforms: platforms,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to post to social media');
    }

    return data;
  } catch (error) {
    console.error('Error posting to social media:', error);
    throw error;
  }
};

export const getConnectedProfiles = async () => {
  try {
    const response = await fetch(`${AYRSHARE_BASE_URL}/profiles`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${AYRSHARE_API_KEY}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get profiles');
    }

    return data;
  } catch (error) {
    console.error('Error getting profiles:', error);
    throw error;
  }
};

export const getPostHistory = async (limit = 10) => {
  try {
    const response = await fetch(`${AYRSHARE_BASE_URL}/history?lastRecords=${limit}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${AYRSHARE_API_KEY}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get post history');
    }

    return data;
  } catch (error) {
    console.error('Error getting post history:', error);
    throw error;
  }
};