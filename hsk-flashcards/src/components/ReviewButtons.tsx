import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface ReviewButtonsProps {
  onAgain: () => void;
  onHard: () => void;
  onGood: () => void;
  onEasy: () => void;
  disabled?: boolean;
}

export default function ReviewButtons({
  onAgain,
  onHard,
  onGood,
  onEasy,
  disabled = false,
}: ReviewButtonsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.againButton]}
        onPress={onAgain}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, styles.againText]}>Again</Text>
        <Text style={styles.buttonSubtext}>&lt;1m</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, styles.hardButton]}
        onPress={onHard}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, styles.hardText]}>Hard</Text>
        <Text style={styles.buttonSubtext}>1d</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, styles.goodButton]}
        onPress={onGood}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, styles.goodText]}>Good</Text>
        <Text style={styles.buttonSubtext}>3d</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, styles.easyButton]}
        onPress={onEasy}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, styles.easyText]}>Easy</Text>
        <Text style={styles.buttonSubtext}>7d</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  againButton: {
    backgroundColor: '#FFEBEE',
    borderColor: '#EF5350',
  },
  hardButton: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FF9800',
  },
  goodButton: {
    backgroundColor: '#E8F5E9',
    borderColor: '#66BB6A',
  },
  easyButton: {
    backgroundColor: '#E3F2FD',
    borderColor: '#42A5F5',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  againText: {
    color: '#C62828',
  },
  hardText: {
    color: '#EF6C00',
  },
  goodText: {
    color: '#2E7D32',
  },
  easyText: {
    color: '#1565C0',
  },
  buttonSubtext: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
});
