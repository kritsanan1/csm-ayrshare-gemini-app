
import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/components/ThemeProvider';
import { getAnalytics } from '@/services/analyticsService';

export default function ExploreScreen() {
  const { colors, theme, setTheme, isDark } = useTheme();
  const [analytics, setAnalytics] = useState({
    stats: { totalPosts: 0, totalCharacters: 0, successfulShares: 0, averageCharacters: 0 },
    events: []
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  const getRecentActivity = () => {
    return analytics.events
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5);
  };

  const getSuccessRate = () => {
    if (analytics.stats.totalPosts === 0) return 0;
    return Math.round((analytics.stats.successfulShares / analytics.stats.totalPosts) * 100);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={[colors.accent + '20', colors.background]}
        style={styles.header}
      >
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          Analytics & Settings 📊
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
          Track your performance and customize your experience
        </ThemedText>
      </LinearGradient>

      <ThemedView style={styles.content}>
        {/* Analytics Section */}
        <Card variant="elevated" style={styles.analyticsCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            📈 Performance Analytics
          </ThemedText>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <ThemedText style={[styles.statNumber, { color: colors.primary }]}>
                {analytics.stats.totalPosts}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                Total Posts
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <ThemedText style={[styles.statNumber, { color: colors.secondary }]}>
                {analytics.stats.successfulShares}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                Successful Shares
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <ThemedText style={[styles.statNumber, { color: colors.accent }]}>
                {getSuccessRate()}%
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                Success Rate
              </ThemedText>
            </View>

            <View style={styles.statItem}>
              <ThemedText style={[styles.statNumber, { color: colors.primary }]}>
                {analytics.stats.averageCharacters}
              </ThemedText>
              <ThemedText style={[styles.statLabel, { color: colors.textSecondary }]}>
                Avg. Characters
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Recent Activity */}
        <Card variant="elevated" style={styles.activityCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            🕒 Recent Activity
          </ThemedText>

          {getRecentActivity().length > 0 ? (
            getRecentActivity().map((event, index) => (
              <Card key={index} variant="outlined" style={styles.activityItem}>
                <View style={styles.activityContent}>
                  <ThemedText style={styles.activityIcon}>
                    {event.type === 'post_generated' ? '🤖' : '📤'}
                  </ThemedText>
                  <View style={styles.activityText}>
                    <ThemedText style={[styles.activityTitle, { color: colors.text }]}>
                      {event.type === 'post_generated' ? 'Generated Post' : 'Shared Post'}
                    </ThemedText>
                    <ThemedText style={[styles.activityDate, { color: colors.textSecondary }]}>
                      {new Date(event.timestamp).toLocaleDateString()}
                    </ThemedText>
                  </View>
                  {event.success !== undefined && (
                    <ThemedText style={event.success ? { color: colors.secondary } : { color: colors.danger }}>
                      {event.success ? '✅' : '❌'}
                    </ThemedText>
                  )}
                </View>
              </Card>
            ))
          ) : (
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
              No recent activity
            </ThemedText>
          )}
        </Card>

        {/* Settings Section */}
        <Card variant="elevated" style={styles.settingsCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            ⚙️ App Settings
          </ThemedText>

          {/* Theme Settings */}
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <ThemedText style={[styles.settingTitle, { color: colors.text }]}>
                🌙 Dark Mode
              </ThemedText>
              <ThemedText style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Toggle between light and dark themes
              </ThemedText>
            </View>
            <Switch
              value={isDark}
              onValueChange={() => setTheme(isDark ? 'light' : 'dark')}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDark ? colors.surface : colors.surface}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <ThemedText style={[styles.settingTitle, { color: colors.text }]}>
                🔄 Auto Theme
              </ThemedText>
              <ThemedText style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Follow system theme automatically
              </ThemedText>
            </View>
            <Switch
              value={theme === 'auto'}
              onValueChange={() => setTheme(theme === 'auto' ? 'light' : 'auto')}
              trackColor={{ false: colors.border, true: colors.secondary }}
              thumbColor={colors.surface}
            />
          </View>
        </Card>

        {/* Tips Section */}
        <Card variant="elevated" style={styles.tipsCard}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            💡 Pro Tips for Better Performance
          </ThemedText>

          {[
            { icon: '🎯', tip: 'Use specific, detailed prompts for better AI generation' },
            { icon: '📱', tip: 'Optimize content length for each platform' },
            { icon: '⏰', tip: 'Post at optimal times for your audience' },
            { icon: '🔄', tip: 'Review and edit generated content before posting' },
            { icon: '📊', tip: 'Track analytics to understand what works' },
          ].map((item, index) => (
            <View key={index} style={styles.tipItem}>
              <ThemedText style={styles.tipIcon}>{item.icon}</ThemedText>
              <ThemedText style={[styles.tipText, { color: colors.text }]}>
                {item.tip}
              </ThemedText>
            </View>
          ))}
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            title="Clear Analytics"
            onPress={loadAnalytics}
            variant="outline"
            icon={<ThemedText>🗑️</ThemedText>}
            style={styles.actionButton}
          />
          
          <Button
            title="Export Data"
            onPress={() => {}}
            variant="outline"
            icon={<ThemedText>📤</ThemedText>}
            style={styles.actionButton}
          />
        </View>
      </ThemedView>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  analyticsCard: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  activityCard: {
    marginBottom: 20,
  },
  activityItem: {
    marginBottom: 8,
  },
  activityContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityDate: {
    fontSize: 12,
  },
  emptyText: {
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  settingsCard: {
    marginBottom: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
  },
  tipsCard: {
    marginBottom: 20,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tipIcon: {
    fontSize: 16,
    marginRight: 12,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
