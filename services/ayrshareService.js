import { SocialMediaApi } from 'social-media-api';
import { AYRSHARE_API_KEY } from '@env';

const ayrshare = new SocialMediaApi(AYRSHARE_API_KEY);

export const postToSocialMedia = async (postContent) => {
  try {
    const response = await ayrshare.post({
      post: postContent,
    });
    return response.data;
  } catch (error) {
    console.error('Error posting to social media:', error);
    throw error;
  }
};

