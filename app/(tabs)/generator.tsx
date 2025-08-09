
import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, Alert, View, TouchableOpacity, Modal, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useTheme } from '@/components/ThemeProvider';

import { generateContent } from '@/services/geminiService';
import { postToSocialMedia } from '@/services/ayrshareService';
import { saveDraft, getDrafts, deleteDraft } from '@/services/draftService';
import { trackPostGeneration, trackPostShare } from '@/services/analyticsService';
import { getTemplates, fillTemplate } from '@/services/templateService';

const toneOptions = [
  { id: 'professional', label: 'Professional', icon: '💼' },
  { id: 'casual', label: 'Casual', icon: '😊' },
  { id: 'humorous', label: 'Humorous', icon: '😄' },
  { id: 'inspirational', label: 'Inspirational', icon: '✨' },
  { id: 'educational', label: 'Educational', icon: '📚' },
];

const platformOptions = [
  { id: 'twitter', label: 'Twitter', limit: 280 },
  { id: 'linkedin', label: 'LinkedIn', limit: 3000 },
  { id: 'facebook', label: 'Facebook', limit: 2000 },
  { id: 'instagram', label: 'Instagram', limit: 2200 },
];

export default function GeneratorScreen() {
  const { colors } = useTheme();
  const [prompt, setPrompt] = useState('');
  const [generatedPost, setGeneratedPost] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [showDrafts, setShowDrafts] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedTone, setSelectedTone] = useState('professional');
  const [selectedPlatform, setSelectedPlatform] = useState('twitter');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [includeEmojis, setIncludeEmojis] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [savedDrafts, savedTemplates] = await Promise.all([
        getDrafts(),
        getTemplates()
      ]);
      setDrafts(savedDrafts);
      setTemplates(savedTemplates);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert('Error', 'Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const platform = platformOptions.find(p => p.id === selectedPlatform);
      const tone = toneOptions.find(t => t.id === selectedTone);
      
      const enhancedPrompt = `Create a ${tone.label.toLowerCase()} social media post for ${platform.label} about: ${prompt}.
      
      Requirements:
      - Keep it under ${platform.limit} characters
      - Make it engaging and shareable
      ${includeHashtags ? '- Include relevant hashtags' : '- Do not include hashtags'}
      ${includeEmojis ? '- Use appropriate emojis' : '- Do not use emojis'}
      - Match the ${tone.label.toLowerCase()} tone perfectly
      - Optimize for ${platform.label} audience`;

      const response = await generateContent(enhancedPrompt);
      setGeneratedPost(response);
      
      await trackPostGeneration(prompt, response);
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate content. Please try again.');
      console.error('Generation error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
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
      `Are you sure you want to post this to your social media accounts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Post', 
          onPress: async () => {
            setIsPosting(true);
            try {
              await postToSocialMedia(generatedPost);
              await trackPostShare(selectedPlatform, true);
              
              Alert.alert('Success', 'Post shared successfully!');
              setGeneratedPost('');
              setPrompt('');
              
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (error) {
              await trackPostShare(selectedPlatform, false);
              Alert.alert('Error', 'Failed to post. Please try again.');
              console.error('Posting error:', error);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            } finally {
              setIsPosting(false);
            }
          }
        }
      ]
    );
  };

  const handleCopy = async () => {
    if (generatedPost) {
      await Clipboard.setStringAsync(generatedPost);
      Alert.alert('Copied', 'Post copied to clipboard!');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleShare = async () => {
    if (generatedPost) {
      try {
        await Share.share({
          message: generatedPost,
          title: 'Generated Social Media Post',
        });
      } catch (error) {
        console.error('Share error:', error);
      }
    }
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
              loadData();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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

  const handleUseTemplate = (template) => {
    setShowTemplates(false);
    // For now, just set the template as the prompt
    // In a full implementation, you'd show a form to fill variables
    setPrompt(template.template);
  };

  const getCharacterLimit = () => {
    const platform = platformOptions.find(p => p.id === selectedPlatform);
    return platform ? platform.limit : 280;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.primary + '20', colors.background]}
        style={styles.header}
      >
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          AI Post Generator 🤖
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          Create engaging content with advanced AI
        </ThemedText>
      </LinearGradient>

      <ThemedView style={styles.content}>
        {/* Settings Section */}
        <Card variant="elevated" style={styles.settingsCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            ⚙️ Generation Settings
          </ThemedText>
          
          {/* Platform Selection */}
          <View style={styles.optionsContainer}>
            <ThemedText style={[styles.optionLabel, { color: colors.text }]}>Platform:</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
              {platformOptions.map((platform) => (
                <TouchableOpacity
                  key={platform.id}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: selectedPlatform === platform.id ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    }
                  ]}
                  onPress={() => {
                    setSelectedPlatform(platform.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <ThemedText style={{
                    color: selectedPlatform === platform.id ? colors.surface : colors.text,
                    fontWeight: selectedPlatform === platform.id ? '600' : '400',
                  }}>
                    {platform.label}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Tone Selection */}
          <View style={styles.optionsContainer}>
            <ThemedText style={[styles.optionLabel, { color: colors.text }]}>Tone:</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
              {toneOptions.map((tone) => (
                <TouchableOpacity
                  key={tone.id}
                  style={[
                    styles.optionChip,
                    {
                      backgroundColor: selectedTone === tone.id ? colors.secondary : colors.surface,
                      borderColor: colors.border,
                    }
                  ]}
                  onPress={() => {
                    setSelectedTone(tone.id);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <ThemedText style={{ marginRight: 4 }}>{tone.icon}</ThemedText>
                  <ThemedText style={{
                    color: selectedTone === tone.id ? colors.surface : colors.text,
                    fontWeight: selectedTone === tone.id ? '600' : '400',
                  }}>
                    {tone.label}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Options */}
          <View style={styles.togglesContainer}>
            <TouchableOpacity
              style={[styles.toggle, { backgroundColor: includeHashtags ? colors.primary + '20' : 'transparent' }]}
              onPress={() => {
                setIncludeHashtags(!includeHashtags);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <ThemedText style={{ color: colors.text }}>
                {includeHashtags ? '✅' : '⬜'} Include Hashtags
              </ThemedText>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.toggle, { backgroundColor: includeEmojis ? colors.primary + '20' : 'transparent' }]}
              onPress={() => {
                setIncludeEmojis(!includeEmojis);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
            >
              <ThemedText style={{ color: colors.text }}>
                {includeEmojis ? '✅' : '⬜'} Include Emojis
              </ThemedText>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Input Section */}
        <Card variant="elevated" style={styles.inputCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            💭 What would you like to post about?
          </ThemedText>
          
          <Input
            placeholder="e.g., 'Latest AI trends in 2024', 'Weekend motivation for entrepreneurs'"
            value={prompt}
            onChangeText={setPrompt}
            multiline
            numberOfLines={3}
            maxLength={500}
          />

          <View style={styles.buttonRow}>
            <Button
              title="Use Template"
              onPress={() => setShowTemplates(true)}
              variant="outline"
              icon={<ThemedText>📝</ThemedText>}
              style={styles.templateButton}
            />
            
            <Button
              title="Generate Post"
              onPress={handleGenerate}
              loading={isGenerating}
              gradient
              icon={<ThemedText>✨</ThemedText>}
              style={styles.generateButton}
            />
          </View>
        </Card>

        {/* Generated Content */}
        {generatedPost ? (
          <Card variant="elevated" style={styles.outputCard}>
            <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
              📄 Generated Post
            </ThemedText>
            
            <Card variant="outlined" style={styles.postPreview}>
              <ThemedText style={[styles.postText, { color: colors.text }]}>
                {generatedPost}
              </ThemedText>
              
              <View style={styles.postMeta}>
                <ThemedText style={[styles.characterCount, { 
                  color: generatedPost.length > getCharacterLimit() ? colors.danger : colors.textSecondary 
                }]}>
                  {generatedPost.length}/{getCharacterLimit()} characters
                </ThemedText>
                <ThemedText style={[styles.platformLabel, { color: colors.textSecondary }]}>
                  {platformOptions.find(p => p.id === selectedPlatform)?.label}
                </ThemedText>
              </View>
            </Card>

            <Input
              label="Edit your post:"
              value={generatedPost}
              onChangeText={setGeneratedPost}
              multiline
              numberOfLines={4}
              maxLength={getCharacterLimit()}
            />

            <View style={styles.actionButtons}>
              <Button
                title="Copy"
                onPress={handleCopy}
                variant="outline"
                icon={<ThemedText>📋</ThemedText>}
                size="small"
              />
              
              <Button
                title="Share"
                onPress={handleShare}
                variant="outline"
                icon={<ThemedText>📤</ThemedText>}
                size="small"
              />
              
              <Button
                title="Save Draft"
                onPress={handleSaveDraft}
                variant="outline"
                icon={<ThemedText>💾</ThemedText>}
                size="small"
              />
            </View>

            <Button
              title="Post to Social Media"
              onPress={handlePost}
              loading={isPosting}
              gradient
              icon={<ThemedText>🚀</ThemedText>}
              size="large"
            />
          </Card>
        ) : null}

        {/* Drafts Section */}
        <Card variant="elevated" style={styles.draftsCard}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => {
              setShowDrafts(!showDrafts);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
              📁 Saved Drafts ({drafts.length})
            </ThemedText>
            <ThemedText style={[styles.toggleIcon, { color: colors.textSecondary }]}>
              {showDrafts ? '▲' : '▼'}
            </ThemedText>
          </TouchableOpacity>
          
          {showDrafts && drafts.length > 0 && (
            <FlatList
              data={drafts.slice(0, 3)}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Card 
                  variant="outlined" 
                  style={styles.draftItem}
                  onPress={() => {
                    setGeneratedPost(item.content);
                    setShowDrafts(false);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <View style={styles.draftHeader}>
                    <ThemedText style={[styles.draftTitle, { color: colors.text }]}>
                      {item.title}
                    </ThemedText>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert(
                          'Delete Draft',
                          'Are you sure?',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete',
                              style: 'destructive',
                              onPress: async () => {
                                await deleteDraft(item.id);
                                loadData();
                              }
                            }
                          ]
                        );
                      }}
                    >
                      <ThemedText style={{ color: colors.danger }}>🗑️</ThemedText>
                    </TouchableOpacity>
                  </View>
                  
                  <ThemedText 
                    style={[styles.draftPreview, { color: colors.textSecondary }]}
                    numberOfLines={2}
                  >
                    {item.content}
                  </ThemedText>
                  
                  <ThemedText style={[styles.draftDate, { color: colors.textSecondary }]}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </ThemedText>
                </Card>
              )}
            />
          )}
        </Card>
      </ThemedView>

      {/* Templates Modal */}
      <Modal
        visible={showTemplates}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <Card variant="elevated" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle" style={{ color: colors.text }}>
                📝 Choose Template
              </ThemedText>
              <TouchableOpacity onPress={() => setShowTemplates(false)}>
                <ThemedText style={{ color: colors.textSecondary, fontSize: 24 }}>×</ThemedText>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={templates}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Card
                  variant="outlined"
                  style={styles.templateItem}
                  onPress={() => handleUseTemplate(item)}
                >
                  <ThemedText style={[styles.templateTitle, { color: colors.text }]}>
                    {item.title}
                  </ThemedText>
                  <ThemedText
                    style={[styles.templatePreview, { color: colors.textSecondary }]}
                    numberOfLines={3}
                  >
                    {item.template}
                  </ThemedText>
                  <ThemedText style={[styles.templateCategory, { color: colors.primary }]}>
                    {item.category}
                  </ThemedText>
                </Card>
              )}
            />
          </Card>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  content: {
    padding: 20,
    backgroundColor: 'transparent',
  },
  settingsCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  optionsScroll: {
    flexDirection: 'row',
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  togglesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  toggle: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  inputCard: {
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  templateButton: {
    flex: 1,
  },
  generateButton: {
    flex: 2,
  },
  outputCard: {
    marginBottom: 20,
  },
  postPreview: {
    marginBottom: 16,
  },
  postText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  characterCount: {
    fontSize: 12,
    fontWeight: '600',
  },
  platformLabel: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  draftsCard: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleIcon: {
    fontSize: 16,
  },
  draftItem: {
    marginBottom: 8,
  },
  draftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  draftTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  draftPreview: {
    fontSize: 12,
    marginBottom: 4,
  },
  draftDate: {
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  templateItem: {
    marginBottom: 8,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  templatePreview: {
    fontSize: 12,
    marginBottom: 8,
  },
  templateCategory: {
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
});
