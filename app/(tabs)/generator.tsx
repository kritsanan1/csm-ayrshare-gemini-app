
import React, { useState, useEffect } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator, FlatList } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { generateContent } from '@/services/geminiService';
import { postToSocialMedia } from '@/services/ayrshareService';
import { saveDraft, getDrafts, deleteDraft } from '@/services/draftService';

export default function GeneratorScreen() {
  const [prompt, setPrompt] = useState('');
  const [generatedPost, setGeneratedPost] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [showDrafts, setShowDrafts] = useState(false);

  useEffect(() => {
    loadDrafts();
  }, []);

  const loadDrafts = async () => {
    try {
      const savedDrafts = await getDrafts();
      setDrafts(savedDrafts);
    } catch (error) {
      console.error('Error loading drafts:', error);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert('Error', 'Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    try {
      const enhancedPrompt = `Create a social media post about: ${prompt}. Make it engaging, include relevant hashtags, and keep it under 280 characters.`;
      const response = await generateContent(enhancedPrompt);
      setGeneratedPost(response);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate content. Please try again.');
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePost = async () => {
    if (!generatedPost.trim()) {
      Alert.alert('Error', 'No content to post');
      return;
    }

    Alert.alert(
      'Confirm Post',
      'Are you sure you want to post this to your social media accounts?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Post', 
          onPress: async () => {
            setIsPosting(true);
            try {
              await postToSocialMedia(generatedPost);
              Alert.alert('Success', 'Post shared successfully!');
              setGeneratedPost('');
              setPrompt('');
            } catch (error) {
              Alert.alert('Error', 'Failed to post. Please try again.');
              console.error('Posting error:', error);
            } finally {
              setIsPosting(false);
            }
          }
        }
      ]
    );
  };

  const handleSaveDraft = async () => {
    if (!generatedPost.trim()) {
      Alert.alert('Error', 'No content to save');
      return;
    }

    Alert.prompt(
      'Save Draft',
      'Enter a title for this draft:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async (title) => {
            try {
              await saveDraft(title, generatedPost);
              Alert.alert('Success', 'Draft saved successfully!');
              loadDrafts();
            } catch (error) {
              Alert.alert('Error', 'Failed to save draft');
            }
          }
        }
      ],
      'plain-text',
      'My Draft'
    );
  };

  const handleLoadDraft = (draft) => {
    setGeneratedPost(draft.content);
    setShowDrafts(false);
  };

  const handleDeleteDraft = async (draftId) => {
    Alert.alert(
      'Delete Draft',
      'Are you sure you want to delete this draft?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDraft(draftId);
              loadDrafts();
              Alert.alert('Success', 'Draft deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete draft');
            }
          }
        }
      ]
    );
  };

  const renderDraft = ({ item }) => (
    <ThemedView style={styles.draftItem}>
      <TouchableOpacity 
        style={styles.draftContent}
        onPress={() => handleLoadDraft(item)}
      >
        <ThemedText style={styles.draftTitle}>{item.title}</ThemedText>
        <ThemedText style={styles.draftPreview} numberOfLines={2}>
          {item.content}
        </ThemedText>
        <ThemedText style={styles.draftDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </ThemedText>
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => handleDeleteDraft(item.id)}
      >
        <ThemedText style={styles.deleteButtonText}>×</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>AI Post Generator</ThemedText>
        
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            What would you like to post about?
          </ThemedText>
          
          <TextInput
            style={styles.input}
            placeholder="e.g., 'Latest AI trends', 'Weekend motivation', 'Product launch'"
            value={prompt}
            onChangeText={setPrompt}
            multiline
            numberOfLines={3}
            placeholderTextColor="#666"
          />
          
          <TouchableOpacity 
            style={[styles.button, styles.generateButton]}
            onPress={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <ThemedText style={styles.buttonText}>Generate Post</ThemedText>
            )}
          </TouchableOpacity>
        </ThemedView>

        {generatedPost ? (
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Generated Post
            </ThemedText>
            
            <ThemedView style={styles.postPreview}>
              <ThemedText style={styles.postText}>{generatedPost}</ThemedText>
            </ThemedView>
            
            <TextInput
              style={styles.editInput}
              value={generatedPost}
              onChangeText={setGeneratedPost}
              multiline
              numberOfLines={4}
              placeholder="Edit your post here..."
              placeholderTextColor="#666"
            />
            
            <ThemedView style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.button, styles.draftButton]}
                onPress={handleSaveDraft}
              >
                <ThemedText style={styles.buttonText}>Save Draft</ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.button, styles.postButton]}
                onPress={handlePost}
                disabled={isPosting}
              >
                {isPosting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <ThemedText style={styles.buttonText}>Post to Social Media</ThemedText>
                )}
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        ) : null}

        <ThemedView style={styles.section}>
          <TouchableOpacity 
            style={styles.draftsToggle}
            onPress={() => setShowDrafts(!showDrafts)}
          >
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Saved Drafts ({drafts.length})
            </ThemedText>
            <ThemedText style={styles.toggleText}>
              {showDrafts ? '▲' : '▼'}
            </ThemedText>
          </TouchableOpacity>
          
          {showDrafts && (
            <FlatList
              data={drafts}
              renderItem={renderDraft}
              keyExtractor={(item) => item.id}
              style={styles.draftsList}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <ThemedText style={styles.emptyText}>No drafts saved yet</ThemedText>
              }
            />
          )}
        </ThemedView>

        <ThemedView style={styles.tipsSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Tips</ThemedText>
          <ThemedText style={styles.tipText}>• Be specific with your prompts</ThemedText>
          <ThemedText style={styles.tipText}>• Mention your target audience</ThemedText>
          <ThemedText style={styles.tipText}>• Include the tone you want (professional, casual, funny)</ThemedText>
          <ThemedText style={styles.tipText}>• You can edit the generated post before sharing</ThemedText>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 15,
    marginTop: 10,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  generateButton: {
    backgroundColor: '#007AFF',
  },
  postButton: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  postPreview: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  postText: {
    fontSize: 16,
    lineHeight: 22,
  },
  tipsSection: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  tipText: {
    fontSize: 14,
    marginBottom: 5,
    opacity: 0.8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  draftButton: {
    backgroundColor: '#FF9500',
    flex: 1,
  },
  draftsToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  toggleText: {
    fontSize: 18,
    opacity: 0.6,
  },
  draftsList: {
    maxHeight: 300,
  },
  draftItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 10,
    overflow: 'hidden',
  },
  draftContent: {
    flex: 1,
    padding: 12,
  },
  draftTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  draftPreview: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 4,
  },
  draftDate: {
    fontSize: 12,
    opacity: 0.5,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.5,
    fontStyle: 'italic',
    marginTop: 20,
  },
});
