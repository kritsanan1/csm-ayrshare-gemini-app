
import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, Dimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/components/ThemeProvider';
import { getAnalytics } from '@/services/analyticsService';
import { getDrafts } from '@/services/draftService';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { colors } = useTheme();
  const [stats, setStats] = useState({ totalPosts: 0, drafts: 0, successfulShares: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [analytics, drafts] = await Promise.all([
        getAnalytics(),
        getDrafts()
      ]);
      
      setStats({
        totalPosts: analytics.stats.totalPosts,
        drafts: drafts.length,
        successfulShares: analytics.stats.successfulShares,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const features = [
    {
      icon: '🤖',
      title: 'AI Generation',
      description: 'Create engaging posts with advanced AI',
      color: colors.primary,
    },
    {
      icon: '📝',
      title: 'Smart Templates',
      description: 'Use pre-built templates for quick posting',
      color: colors.secondary,
    },
    {
      icon: '📊',
      title: 'Analytics',
      description: 'Track your posting performance',
      color: colors.accent,
    },
    {
      icon: '🎨',
      title: 'Customization',
      description: 'Personalize your content style',
      color: colors.primary,
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero Section */}
      <LinearGradient
        colors={colors.gradient}
        style={styles.heroSection}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ThemedView style={styles.heroContent}>
          <ThemedText type="title" style={[styles.heroTitle, { color: colors.surface }]}>
            Welcome to AI Social! ✨
          </ThemedText>
          <ThemedText style={[styles.heroSubtitle, { color: colors.surface }]}>
            Create amazing social media content with the power of AI
          </ThemedText>
          
          <Button
            title="Start Creating"
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
            variant="secondary"
            size="large"
            style={styles.heroButton}
          />
        </ThemedView>
      </LinearGradient>

      {/* Stats Section */}
      <ThemedView style={styles.statsSection}>
        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          Your Progress
        </ThemedText>
        
        <View style={styles.statsGrid}>
          <Card variant="elevated" style={styles.statCard}>
            <ThemedText style={[styles.statNumber, { color: colors.primary }]}>
              {stats.totalPosts}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
              Posts Generated
            </ThemedText>
          </Card>
          
          <Card variant="elevated" style={styles.statCard}>
            <ThemedText style={[styles.statNumber, { color: colors.secondary }]}>
              {stats.drafts}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
              Saved Drafts
            </ThemedText>
          </Card>
          
          <Card variant="elevated" style={styles.statCard}>
            <ThemedText style={[styles.statNumber, { color: colors.accent }]}>
              {stats.successfulShares}
            </ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
              Successful Shares
            </ThemedText>
          </Card>
        </View>
      </ThemedView>

      {/* Features Section */}
      <ThemedView style={styles.featuresSection}>
        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          Powerful Features
        </ThemedText>
        
        {features.map((feature, index) => (
          <Card
            key={index}
            variant="default"
            style={styles.featureCard}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <View style={styles.featureContent}>
              <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
                <ThemedText style={styles.featureEmoji}>{feature.icon}</ThemedText>
              </View>
              
              <View style={styles.featureText}>
                <ThemedText style={[styles.featureTitle, { color: colors.text }]}>
                  {feature.title}
                </ThemedText>
                <ThemedText style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {feature.description}
                </ThemedText>
              </View>
            </View>
          </Card>
        ))}
      </ThemedView>

      {/* Quick Actions */}
      <ThemedView style={styles.quickActionsSection}>
        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          Quick Actions
        </ThemedText>
        
        <View style={styles.quickActionsGrid}>
          <Button
            title="Generate Post"
            onPress={() => {}}
            gradient
            icon={<ThemedText>🤖</ThemedText>}
            style={styles.quickActionButton}
          />
          
          <Button
            title="View Drafts"
            onPress={() => {}}
            variant="outline"
            icon={<ThemedText>📝</ThemedText>}
            style={styles.quickActionButton}
          />
        </View>
      </ThemedView>

      {/* Tips Section */}
      <Card variant="elevated" style={styles.tipsCard}>
        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          💡 Pro Tips
        </ThemedText>
        
        {[
          'Be specific with your prompts for better results',
          'Use templates to maintain consistency',
          'Edit generated content to match your voice',
          'Track analytics to improve performance',
        ].map((tip, index) => (
          <View key={index} style={styles.tipItem}>
            <ThemedText style={[styles.tipBullet, { color: colors.primary }]}>•</ThemedText>
            <ThemedText style={[styles.tipText, { color: colors.text }]}>
              {tip}
            </ThemedText>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroSection: {
    paddingTop: 80,
    paddingBottom: 50,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroContent: {
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  heroTitle: {
    textAlign: 'center',
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    textAlign: 'center',
    fontSize: 18,
    opacity: 0.9,
    marginBottom: 40,
    paddingHorizontal: 24,
    lineHeight: 26,
  },
  heroButton: {
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  statsSection: {
    padding: 24,
    backgroundColor: 'transparent',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 24,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
    opacity: 0.8,
  },
  featuresSection: {
    padding: 24,
    paddingTop: 0,
    backgroundColor: 'transparent',
  },
  featureCard: {
    marginBottom: 16,
  },
  featureContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
  },
  quickActionsSection: {
    padding: 20,
    paddingTop: 0,
    backgroundColor: 'transparent',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
  },
  tipsCard: {
    margin: 20,
    marginTop: 0,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  tipBullet: {
    fontSize: 16,
    marginRight: 12,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
