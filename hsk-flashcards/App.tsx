import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import DashboardScreen from './src/screens/DashboardScreen';
import StudyScreen from './src/screens/StudyScreen';
import VocabularyScreen from './src/screens/VocabularyScreen';
import { initDB, seedVocabulary } from './src/utils/database';
import hsk5Words from './src/data/hsk5-words.json';

type Tab = 'dashboard' | 'study' | 'vocabulary';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<Tab>('dashboard');

  // Initialize database and seed vocabulary on first launch
  useEffect(() => {
    async function initialize() {
      try {
        await initDB();
        await seedVocabulary(hsk5Words as any);
      } catch (error) {
        console.error('Error initializing database:', error);
      }
    }
    initialize();
  }, []);

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen navigation={{ navigate: setActiveTab, addListener: () => () => {} }} />;
      case 'study':
        return <StudyScreen />;
      case 'vocabulary':
        return <VocabularyScreen />;
      default:
        return <DashboardScreen navigation={{ navigate: setActiveTab, addListener: () => () => {} }} />;
    }
  };

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <View style={styles.content}>
            {renderScreen()}
          </View>
        </SafeAreaView>
        
        {/* Bottom Navigation */}
        <SafeAreaView style={styles.bottomSafeArea} edges={['bottom']}>
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
              onPress={() => setActiveTab('dashboard')}
            >
              <Text style={[styles.tabIcon, activeTab === 'dashboard' && styles.activeTabIcon]}>
                🏠
              </Text>
              <Text style={[styles.tabLabel, activeTab === 'dashboard' && styles.activeTabLabel]}>
                Home
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'study' && styles.activeTab]}
              onPress={() => setActiveTab('study')}
            >
              <Text style={[styles.tabIcon, activeTab === 'study' && styles.activeTabIcon]}>
                📚
              </Text>
              <Text style={[styles.tabLabel, activeTab === 'study' && styles.activeTabLabel]}>
                Study
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'vocabulary' && styles.activeTab]}
              onPress={() => setActiveTab('vocabulary')}
            >
              <Text style={[styles.tabIcon, activeTab === 'vocabulary' && styles.activeTabIcon]}>
                📝
              </Text>
              <Text style={[styles.tabLabel, activeTab === 'vocabulary' && styles.activeTabLabel]}>
                Words
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  bottomSafeArea: {
    backgroundColor: '#ffffff',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  activeTab: {
    backgroundColor: 'transparent',
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  activeTabIcon: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  activeTabLabel: {
    color: '#4CAF50',
  },
});
