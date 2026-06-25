import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import StatCard from '../components/StatCard';
import { getDashboardStats, resetDailyCounterIfNeeded } from '../utils/database';

interface DashboardStats {
  totalWords: number;
  wordsDueToday: number;
  masteredWords: number;
  learningWords: number;
  newWords: number;
  currentStreak: number;
  todayCount: number;
  dailyGoal: number;
}

export default function DashboardScreen({ navigation }: { navigation: any }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    setLoading(true);
    await resetDailyCounterIfNeeded();
    const data = await getDashboardStats();
    setStats(data);
    setLoading(false);
  }

  // Auto-refresh stats when coming back to this screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadStats();
    });
    return unsubscribe;
  }, [navigation]);

  if (loading || !stats) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const goalProgress = Math.min(100, (stats.todayCount / stats.dailyGoal) * 100);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>你好！👋</Text>
        <Text style={styles.title}>Ready to learn Chinese?</Text>
      </View>

      {/* Daily Goal Progress */}
      <View style={styles.goalContainer}>
        <View style={styles.goalHeader}>
          <Text style={styles.goalTitle}>Daily Goal</Text>
          <Text style={styles.goalCount}>{stats.todayCount} / {stats.dailyGoal}</Text>
        </View>
        <View style={styles.goalBarContainer}>
          <View style={[styles.goalBar, { width: `${goalProgress}%` }]} />
        </View>
        {stats.todayCount >= stats.dailyGoal && (
          <Text style={styles.goalComplete}>🎉 Goal completed!</Text>
        )}
      </View>

      {/* Main Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Due Today"
          value={stats.wordsDueToday}
          color="#FF7043"
          icon="📚"
          onPress={() => navigation.navigate('study')}
        />
        <StatCard
          title="Streak"
          value={`${stats.currentStreak}🔥`}
          color="#AB47BC'
          icon="⚡"
        />
        <StatCard
          title="Mastered"
          value={stats.masteredWords}
          color="#66BB6A"
          icon="🏆"
        />
        <StatCard
          title="Learning"
          value={stats.learningWords}
          color="#42A5F5"
          icon="📖"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('study')}
        >
          <Text style={styles.actionIcon}>🎯</Text>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Start Studying</Text>
            <Text style={styles.actionSubtitle}>
              {stats.wordsDueToday > 0 
                ? `${stats.wordsDueToday} cards due for review`
                : 'Learn new words'}
            </Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('vocabulary')}
        >
          <Text style={styles.actionIcon}>📝</Text>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>Vocabulary List</Text>
            <Text style={styles.actionSubtitle}>
              Browse all {stats.totalWords} HSK 5 words
            </Text>
          </View>
          <Text style={styles.actionArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Statistics Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Progress</Text>
        
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{stats.newWords}</Text>
            <Text style={styles.summaryLabel}>New Words</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{stats.learningWords}</Text>
            <Text style={styles.summaryLabel}>In Learning</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{stats.masteredWords}</Text>
            <Text style={styles.summaryLabel}>Mastered</Text>
          </View>
        </View>
      </View>

      {/* Motivational Message */}
      <View style={styles.motivationContainer}>
        <Text style={styles.motivationText}>
          {stats.currentStreak > 0 
            ? `🔥 You're on a ${stats.currentStreak}-day streak! Keep it up!`
            : '🌟 Start your learning journey today!'}
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#ffffff',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    color: '#666',
  },
  goalContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: -16,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  goalCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  goalBarContainer: {
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  goalBar: {
    height: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 6,
  },
  goalComplete: {
    textAlign: 'center',
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    marginTop: 16,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  actionArrow: {
    fontSize: 24,
    color: '#CCC',
  },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  motivationContainer: {
    backgroundColor: '#FFF3E0',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  motivationText: {
    fontSize: 14,
    color: '#E65100',
    textAlign: 'center',
    lineHeight: 20,
  },
});
