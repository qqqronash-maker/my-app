import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Linking } from 'react-native';
import * as Speech from 'expo-speech';
import FlashCard from '../components/FlashCard';
import ReviewButtons from '../components/ReviewButtons';
import { 
  getDueWords, 
  getNewWords, 
  updateWordProgress,
  getDashboardStats 
} from '../utils/database';
import type { Word, WordProgress } from '../utils/database';

type StudyWord = Word & WordProgress;

export default function StudyScreen() {
  const [studyQueue, setStudyQueue] = useState<StudyWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudyQueue();
  }, []);

  async function loadStudyQueue() {
    setLoading(true);
    try {
      // First get due review cards
      const dueWords = await getDueWords(20);
      
      // Then get new cards if we have space
      const remainingSlots = Math.max(0, 20 - dueWords.length);
      const newWords = remainingSlots > 0 ? await getNewWords(remainingSlots) : [];
      
      const combined = [...dueWords, ...newWords];
      setStudyQueue(combined);
      setCurrentIndex(0);
      setIsFlipped(false);
      setSessionCount(0);
    } catch (error) {
      console.error('Error loading study queue:', error);
    } finally {
      setLoading(false);
    }
  }

  const currentWord = studyQueue[currentIndex];

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleSpeak = (text: string) => {
    Speech.speak(text, { language: 'zh-CN' });
  };

  const handleReview = async (quality: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentWord) return;

    try {
      await updateWordProgress(currentWord.id, quality);
      setSessionCount(prev => prev + 1);
    } catch (error) {
      console.error('Error updating progress:', error);
    }

    // Move to next card
    if (currentIndex < studyQueue.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      // Session complete, reload queue
      loadStudyQueue();
    }
  };

  const handleAgain = () => handleReview('again');
  const handleHard = () => handleReview('hard');
  const handleGood = () => handleReview('good');
  const handleEasy = () => handleReview('easy');

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading cards...</Text>
      </View>
    );
  }

  if (!currentWord) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>🎉 All done!</Text>
        <Text style={styles.emptySubtitle}>No more cards to review right now.</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={loadStudyQueue}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progress = ((currentIndex) / studyQueue.length) * 100;

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
        <Text style={styles.progressText}>
          {currentIndex + 1} / {studyQueue.length}
        </Text>
      </View>

      {/* Card area */}
      <View style={styles.cardArea}>
        <FlashCard
          hanzi={currentWord.hanzi}
          pinyin={currentWord.pinyin}
          english={currentWord.english}
          exampleChinese={currentWord.exampleChinese}
          examplePinyin={currentWord.examplePinyin}
          exampleEnglish={currentWord.exampleEnglish}
          isFlipped={isFlipped}
          onFlip={handleFlip}
          isActive={true}
          onSwipeLeft={handleAgain}
          onSwipeRight={handleGood}
        />
        
        {/* Speak button */}
        <TouchableOpacity 
          style={styles.speakButton}
          onPress={() => handleSpeak(currentWord.hanzi)}
        >
          <Text style={styles.speakButtonText}>🔊 Listen</Text>
        </TouchableOpacity>
      </View>

      {/* Review buttons */}
      {isFlipped && (
        <ReviewButtons
          onAgain={handleAgain}
          onHard={handleHard}
          onGood={handleGood}
          onEasy={handleEasy}
        />
      )}

      {!isFlipped && (
        <View style={styles.hintContainer}>
          <Text style={styles.hintText}>Tap card to see meaning</Text>
        </View>
      )}
    </View>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  refreshButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 4,
    position: 'relative',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    position: 'absolute',
    right: 0,
    top: -20,
    fontSize: 12,
    color: '#666',
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 16,
  },
  speakButton: {
    marginTop: 16,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  speakButtonText: {
    color: '#1976D2',
    fontSize: 16,
    fontWeight: '600',
  },
  hintContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  hintText: {
    color: '#999',
    fontSize: 14,
  },
});
