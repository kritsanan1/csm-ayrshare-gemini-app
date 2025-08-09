import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, ScrollView, ActivityIndicator } from 'react-native';
import { postToSocialMedia } from './services/ayrshareService';
import { generateContent } from './services/geminiService';

export default function App() {
  const [socialPost, setSocialPost] = useState('');
  const [geminiPrompt, setGeminiPrompt] = useState('');
  const [geminiResponse, setGeminiResponse] = useState('');
  const [ayrshareResponse, setAyrshareResponse] = useState('');
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [loadingAyrshare, setLoadingAyrshare] = useState(false);

  const handleGeminiGenerate = async () => {
    setLoadingGemini(true);
    try {
      const response = await generateContent(geminiPrompt);
      setGeminiResponse(response);
    } catch (error) {
      setGeminiResponse(`Error: ${error.message}`);
    } finally {
      setLoadingGemini(false);
    }
  };

  const handleAyrsharePost = async () => {
    setLoadingAyrshare(true);
    try {
      const response = await postToSocialMedia(socialPost);
      setAyrshareResponse(JSON.stringify(response, null, 2));
    } catch (error) {
      setAyrshareResponse(`Error: ${error.message}`);
    } finally {
      setLoadingAyrshare(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>CSM with Ayrshare & Gemini</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gemini Content Generation</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter prompt for Gemini (e.g., 'Write a short social media post about AI')"
          value={geminiPrompt}
          onChangeText={setGeminiPrompt}
          multiline
        />
        <Button
          title={loadingGemini ? 'Generating...' : 'Generate Content'}
          onPress={handleGeminiGenerate}
          disabled={loadingGemini}
        />
        {loadingGemini && <ActivityIndicator style={styles.spinner} size="small" color="#0000ff" />}
        {geminiResponse ? (
          <View style={styles.responseBox}>
            <Text style={styles.responseText}>{geminiResponse}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ayrshare Social Media Posting</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter social media post content"
          value={socialPost}
          onChangeText={setSocialPost}
          multiline
        />
        <Button
          title={loadingAyrshare ? 'Posting...' : 'Post to Social Media'}
          onPress={handleAyrsharePost}
          disabled={loadingAyrshare}
        />
        {loadingAyrshare && <ActivityIndicator style={styles.spinner} size="small" color="#0000ff" />}
        {ayrshareResponse ? (
          <View style={styles.responseBox}>
            <Text style={styles.responseText}>{ayrshareResponse}</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  section: {
    width: '100%',
    marginBottom: 30,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
    width: '100%',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  responseBox: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 5,
    marginTop: 15,
    width: '100%',
  },
  responseText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  spinner: {
    marginTop: 10,
  },
});


