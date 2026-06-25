import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity } from 'react-native';
import WordItem from '../components/WordItem';
import { getAllWords, searchWords, getWordsByStatus } from '../utils/database';
import type { Word, WordProgress } from '../utils/database';

type FilterStatus = 'all' | 'new' | 'learning' | 'review' | 'mastered';

export default function VocabularyScreen() {
  const [words, setWords] = useState<(Word & WordProgress)[]>([]);
  const [filteredWords, setFilteredWords] = useState<(Word & WordProgress)[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWords();
  }, []);

  async function loadWords() {
    setLoading(true);
    try {
      const allWords = await getAllWords();
      // Get progress for each word
      const wordsWithProgress: (Word & WordProgress)[] = [];
      
      for (const word of allWords) {
        // We need to join with progress - for simplicity, fetch all at once
        const progress = await getWordsByStatus('all');
        break;
      }
      
      // Better approach: get all words with their progress in one query
      const db = require('../utils/database');
      const database = await db.initDB();
      
      const result = await database.getAllAsync<(Word & WordProgress)>(
        `SELECT w.*, wp.status, wp.nextReviewDate, wp.streak, wp.lastReviewed, wp.timesCorrect, wp.timesIncorrect
         FROM words w
         LEFT JOIN word_progress wp ON w.id = wp.wordId
         ORDER BY w.id`
      );
      
      setWords(result || []);
      setFilteredWords(result || []);
    } catch (error) {
      console.error('Error loading words:', error);
    } finally {
      setLoading(false);
    }
  }

  // Filter and search
  useEffect(() => {
    let result = [...words];

    // Apply status filter
    if (activeFilter !== 'all') {
      result = result.filter(word => word.status === activeFilter);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        word =>
          word.hanzi.includes(query) ||
          word.pinyin.toLowerCase().includes(query) ||
          word.english.toLowerCase().includes(query)
      );
    }

    setFilteredWords(result);
  }, [searchQuery, activeFilter, words]);

  const renderWord = ({ item }: { item: Word & WordProgress }) => (
    <WordItem
      hanzi={item.hanzi}
      pinyin={item.pinyin}
      english={item.english}
      status={item.status}
    />
  );

  const filters: { key: FilterStatus; label: string; color: string }[] = [
    { key: 'all', label: 'All', color: '#757575' },
    { key: 'new', label: 'New', color: '#BDBDBD' },
    { key: 'learning', label: 'Learning', color: '#FFA726' },
    { key: 'review', label: 'Review', color: '#42A5F5' },
    { key: 'mastered', label: 'Mastered', color: '#66BB6A' },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading vocabulary...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by Chinese, pinyin, or English..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                activeFilter === item.key && { backgroundColor: item.color },
              ]}
              onPress={() => setActiveFilter(item.key)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  activeFilter === item.key && styles.filterButtonTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Word List */}
      <View style={styles.listHeader}>
        <Text style={styles.countText}>{filteredWords.length} words</Text>
      </View>

      <FlatList
        data={filteredWords}
        renderItem={renderWord}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No words found</Text>
          </View>
        }
      />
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    margin: 16,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    fontSize: 20,
    color: '#999',
    padding: 8,
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginHorizontal: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  countText: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
