import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 48;
const CARD_HEIGHT = 400;
const SWIPE_THRESHOLD = 120;

interface FlashCardProps {
  hanzi: string;
  pinyin: string;
  english: string;
  exampleChinese: string;
  examplePinyin: string;
  exampleEnglish: string;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  isFlipped: boolean;
  onFlip: () => void;
  isActive: boolean;
}

export default function FlashCard({
  hanzi,
  pinyin,
  english,
  exampleChinese,
  examplePinyin,
  exampleEnglish,
  onSwipeLeft,
  onSwipeRight,
  isFlipped,
  onFlip,
  isActive,
}: FlashCardProps) {
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handleSwipeEnd = (direction: number) => {
    if (direction < -SWIPE_THRESHOLD && onSwipeLeft) {
      onSwipeLeft();
    } else if (direction > SWIPE_THRESHOLD && onSwipeRight) {
      onSwipeRight();
    }
  };

  const pan = Gesture.Pan()
    .enabled(isActive)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      rotate.value = event.translationX * 0.05;
    })
    .onEnd((event) => {
      if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-width * 2, {}, () => {
          if (onSwipeLeft) runOnJS(onSwipeLeft)();
        });
      } else if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(width * 2, {}, () => {
          if (onSwipeRight) runOnJS(onSwipeRight)();
        });
      } else {
        translateX.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(
      translateX.value,
      [-width / 2, 0, width / 2],
      [-15, 0, 15]
    );

    return {
      transform: [
        { translateX: translateX.value },
        { rotate: `${rotateValue}deg` },
      ],
      opacity: opacity.value,
    };
  });

  // Front side (Chinese)
  const frontContent = (
    <View style={styles.cardFront}>
      <View style={styles.hanziContainer}>
        <Text style={styles.hanziText}>{hanzi}</Text>
        <Text style={styles.pinyinText}>{pinyin}</Text>
      </View>
      <View style={styles.exampleContainer}>
        <Text style={styles.exampleChinese}>{exampleChinese}</Text>
        <Text style={styles.examplePinyin}>{examplePinyin}</Text>
      </View>
      <Text style={styles.flipHint}>Tap to flip</Text>
    </View>
  );

  // Back side (English)
  const backContent = (
    <View style={[styles.cardBack, styles.flipped]}>
      <View style={styles.englishContainer}>
        <Text style={styles.englishText}>{english}</Text>
      </View>
      <View style={styles.exampleContainer}>
        <Text style={styles.exampleEnglish}>{exampleEnglish}</Text>
      </View>
      <Text style={styles.flipHint}>Tap to flip back</Text>
    </View>
  );

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.cardContainer, animatedStyle]}>
        <TouchableOpacity 
          style={styles.cardTouchable} 
          onPress={onFlip}
          activeOpacity={0.9}
        >
          {isFlipped ? backContent : frontContent}
        </TouchableOpacity>
        
        {/* Swipe indicators */}
        {isActive && (
          <>
            <Animated.View 
              style={[
                styles.swipeIndicator,
                styles.nopeIndicator,
                { opacity: useAnimatedStyle(() => ({
                  opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP)
                })).opacity }
              ]}
            >
              <Text style={styles.swipeText}>AGAIN</Text>
            </Animated.View>
            <Animated.View 
              style={[
                styles.swipeIndicator,
                styles.likeIndicator,
                { opacity: useAnimatedStyle(() => ({
                  opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP)
                })).opacity }
              ]}
            >
              <Text style={styles.swipeText}>GOT IT</Text>
            </Animated.View>
          </>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: 'absolute',
    borderRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  cardTouchable: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardFront: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8F5E9',
  },
  cardBack: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BBDEFB',
  },
  flipped: {
    transform: [{ rotateY: '180deg' }],
  },
  hanziContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  hanziText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 8,
  },
  pinyinText: {
    fontSize: 20,
    color: '#666',
    textAlign: 'center',
  },
  englishContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  englishText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1565C0',
    textAlign: 'center',
  },
  exampleContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 16,
  },
  exampleChinese: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  examplePinyin: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  exampleEnglish: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  flipHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  swipeIndicator: {
    position: 'absolute',
    top: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 3,
  },
  nopeIndicator: {
    left: 24,
    borderColor: '#EF5350',
    transform: [{ rotate: '-15deg' }],
  },
  likeIndicator: {
    right: 24,
    borderColor: '#66BB6A',
    transform: [{ rotate: '15deg' }],
  },
  swipeText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
