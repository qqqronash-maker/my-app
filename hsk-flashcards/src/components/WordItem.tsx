import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface WordItemProps {
  hanzi: string;
  pinyin: string;
  english: string;
  status: string;
  onPress?: () => void;
}

export default function WordItem({ hanzi, pinyin, english, status, onPress }: WordItemProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'mastered':
        return '#66BB6A';
      case 'review':
        return '#42A5F5';
      case 'learning':
        return '#FFA726';
      default:
        return '#BDBDBD';
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'mastered':
        return 'Mastered';
      case 'review':
        return 'Review';
      case 'learning':
        return 'Learning';
      default:
        return 'New';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftContent}>
        <Text style={styles.hanzi}>{hanzi}</Text>
        <Text style={styles.pinyin}>{pinyin}</Text>
        <Text style={styles.english} numberOfLines={1}>{english}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
        <Text style={styles.statusText}>{getStatusLabel()}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  leftContent: {
    flex: 1,
  },
  hanzi: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  pinyin: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  english: {
    fontSize: 14,
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
