
import AsyncStorage from '@react-native-async-storage/async-storage';

const DRAFTS_KEY = 'social_media_drafts';

class DraftServiceError extends Error {
  constructor(message, operation) {
    super(message);
    this.name = 'DraftServiceError';
    this.operation = operation;
  }
}

const validateDraft = (title, content) => {
  if (!title || !title.trim()) {
    throw new DraftServiceError('Title is required', 'validation');
  }
  if (!content || !content.trim()) {
    throw new DraftServiceError('Content is required', 'validation');
  }
  if (title.length > 100) {
    throw new DraftServiceError('Title must be less than 100 characters', 'validation');
  }
  if (content.length > 5000) {
    throw new DraftServiceError('Content must be less than 5000 characters', 'validation');
  }
};

const getStoredDrafts = async () => {
  try {
    const draftsJson = await AsyncStorage.getItem(DRAFTS_KEY);
    return draftsJson ? JSON.parse(draftsJson) : [];
  } catch (error) {
    console.error('Error parsing stored drafts:', error);
    return [];
  }
};

export const saveDraft = async (title, content, metadata = {}) => {
  try {
    validateDraft(title, content);
    
    const drafts = await getStoredDrafts();
    const newDraft = {
      id: Date.now().toString(),
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: {
        platform: metadata.platform || 'unknown',
        tone: metadata.tone || 'professional',
        characterCount: content.length,
        ...metadata
      }
    };
    
    const updatedDrafts = [newDraft, ...drafts];
    
    // Keep only the most recent 50 drafts
    const limitedDrafts = updatedDrafts.slice(0, 50);
    
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(limitedDrafts));
    return newDraft;
  } catch (error) {
    if (error instanceof DraftServiceError) {
      throw error;
    }
    console.error('Error saving draft:', error);
    throw new DraftServiceError('Failed to save draft', 'save');
  }
};

export const getDrafts = async (options = {}) => {
  try {
    const drafts = await getStoredDrafts();
    let result = drafts;
    
    // Apply filters
    if (options.platform) {
      result = result.filter(draft => 
        draft.metadata?.platform === options.platform
      );
    }
    
    if (options.tone) {
      result = result.filter(draft => 
        draft.metadata?.tone === options.tone
      );
    }
    
    // Apply sorting
    if (options.sortBy === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (options.sortBy === 'length') {
      result.sort((a, b) => b.content.length - a.content.length);
    } else {
      // Default: sort by creation date (newest first)
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    // Apply limit
    if (options.limit && options.limit > 0) {
      result = result.slice(0, options.limit);
    }
    
    return result;
  } catch (error) {
    console.error('Error loading drafts:', error);
    throw new DraftServiceError('Failed to load drafts', 'load');
  }
};

export const updateDraft = async (draftId, updates) => {
  try {
    const drafts = await getStoredDrafts();
    const draftIndex = drafts.findIndex(draft => draft.id === draftId);
    
    if (draftIndex === -1) {
      throw new DraftServiceError('Draft not found', 'update');
    }
    
    if (updates.title !== undefined || updates.content !== undefined) {
      validateDraft(
        updates.title || drafts[draftIndex].title,
        updates.content || drafts[draftIndex].content
      );
    }
    
    drafts[draftIndex] = {
      ...drafts[draftIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
      metadata: {
        ...drafts[draftIndex].metadata,
        ...updates.metadata,
        characterCount: updates.content ? updates.content.length : drafts[draftIndex].metadata.characterCount
      }
    };
    
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    return drafts[draftIndex];
  } catch (error) {
    if (error instanceof DraftServiceError) {
      throw error;
    }
    console.error('Error updating draft:', error);
    throw new DraftServiceError('Failed to update draft', 'update');
  }
};

export const deleteDraft = async (draftId) => {
  try {
    if (!draftId) {
      throw new DraftServiceError('Draft ID is required', 'validation');
    }
    
    const drafts = await getStoredDrafts();
    const draftIndex = drafts.findIndex(draft => draft.id === draftId);
    
    if (draftIndex === -1) {
      throw new DraftServiceError('Draft not found', 'delete');
    }
    
    const updatedDrafts = drafts.filter(draft => draft.id !== draftId);
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
    
    return updatedDrafts;
  } catch (error) {
    if (error instanceof DraftServiceError) {
      throw error;
    }
    console.error('Error deleting draft:', error);
    throw new DraftServiceError('Failed to delete draft', 'delete');
  }
};

export const searchDrafts = async (searchTerm) => {
  try {
    if (!searchTerm || !searchTerm.trim()) {
      return await getDrafts();
    }
    
    const drafts = await getStoredDrafts();
    const term = searchTerm.toLowerCase().trim();
    
    return drafts.filter(draft =>
      draft.title.toLowerCase().includes(term) ||
      draft.content.toLowerCase().includes(term) ||
      draft.metadata?.platform?.toLowerCase().includes(term) ||
      draft.metadata?.tone?.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching drafts:', error);
    throw new DraftServiceError('Failed to search drafts', 'search');
  }
};

export const clearAllDrafts = async () => {
  try {
    await AsyncStorage.removeItem(DRAFTS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing drafts:', error);
    throw new DraftServiceError('Failed to clear drafts', 'clear');
  }
};

export const exportDrafts = async () => {
  try {
    const drafts = await getStoredDrafts();
    return {
      exportDate: new Date().toISOString(),
      version: '1.0',
      totalDrafts: drafts.length,
      drafts: drafts
    };
  } catch (error) {
    console.error('Error exporting drafts:', error);
    throw new DraftServiceError('Failed to export drafts', 'export');
  }
};

export const importDrafts = async (importData, options = { merge: true }) => {
  try {
    if (!importData || !importData.drafts || !Array.isArray(importData.drafts)) {
      throw new DraftServiceError('Invalid import data format', 'import');
    }
    
    const existingDrafts = options.merge ? await getStoredDrafts() : [];
    const importedDrafts = importData.drafts.map(draft => ({
      ...draft,
      id: `imported_${Date.now()}_${Math.random()}`,
      importedAt: new Date().toISOString()
    }));
    
    const allDrafts = [...importedDrafts, ...existingDrafts].slice(0, 50);
    
    await AsyncStorage.setItem(DRAFTS_KEY, JSON.stringify(allDrafts));
    return {
      imported: importedDrafts.length,
      total: allDrafts.length
    };
  } catch (error) {
    if (error instanceof DraftServiceError) {
      throw error;
    }
    console.error('Error importing drafts:', error);
    throw new DraftServiceError('Failed to import drafts', 'import');
  }
};
