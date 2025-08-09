
import AsyncStorage from '@react-native-async-storage/async-storage';

const DRAFTS_KEY = 'social_media_drafts';

export const saveDraft = async (title, content) => {
  try {
    const drafts = await getDrafts();
    const newDraft = {
      id: Date.now().toString(),
      title: title || 'Untitled Draft',
      content,
      createdAt: new Date().toISOString(),
    };
    
    const updatedDrafts = [newDraft, ...drafts];
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
    return newDraft;
  } catch (error) {
    console.error('Error saving draft:', error);
    throw error;
  }
};

export const getDrafts = async () => {
  try {
    const draftsJson = await AsyncStorage.getItem(DRAFTS_KEY);
    return draftsJson ? JSON.parse(draftsJson) : [];
  } catch (error) {
    console.error('Error loading drafts:', error);
    return [];
  }
};

export const deleteDraft = async (draftId) => {
  try {
    const drafts = await getDrafts();
    const updatedDrafts = drafts.filter(draft => draft.id !== draftId);
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
    return updatedDrafts;
  } catch (error) {
    console.error('Error deleting draft:', error);
    throw error;
  }
};

export const updateDraft = async (draftId, title, content) => {
  try {
    const drafts = await getDrafts();
    const updatedDrafts = drafts.map(draft => 
      draft.id === draftId 
        ? { ...draft, title, content, updatedAt: new Date().toISOString() }
        : draft
    );
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
    return updatedDrafts;
  } catch (error) {
    console.error('Error updating draft:', error);
    throw error;
  }
};
