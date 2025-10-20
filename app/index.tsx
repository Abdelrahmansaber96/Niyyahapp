import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, I18nManager, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  markWelcomeAlertAsShown,
  registerForPushNotificationsAsync,
  scheduleDailyNotification,
  shouldShowWelcomeAlert,
} from '../services/notificationService';
import { useNiyyahStore } from '../stores/niyyahStore';

// Force RTL for Arabic
I18nManager.forceRTL(true);

// Islamic Professional Color Palette
const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  beige: { main: '#F7EED3', light: '#FEFDFB' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
  red: { main: '#DC2626', light: '#FEE2E2' },
};

export default function Index() {
  const [currentIntentionIndex, setCurrentIntentionIndex] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [tapCount, setTapCount] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const toastAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const { dailyIntentions, fetchDailyIntentions, addRecitedNiyyah } = useNiyyahStore();

  useEffect(() => {
    fetchDailyIntentions();
    checkWelcomeAlert();
  }, [fetchDailyIntentions]);

  const checkWelcomeAlert = async () => {
    const shouldShow = await shouldShowWelcomeAlert();
    if (shouldShow) {
      setTimeout(() => {
        Alert.alert(
          '🌙 مرحبًا بك في تطبيق النية',
          'هل ترغب في تلقي تذكيرات يومية بنوايا وأذكار جميلة؟\n\nستساعدك على بدء يومك بإخلاص وبركة 🌸',
          [
            {
              text: 'لا، شكراً',
              style: 'cancel',
              onPress: async () => {
                await markWelcomeAlertAsShown();
              },
            },
            {
              text: 'نعم، أرغب 💚',
              onPress: async () => {
                await markWelcomeAlertAsShown();
                const granted = await registerForPushNotificationsAsync();
                if (granted) {
                  await scheduleDailyNotification(6, 0);
                  Alert.alert(
                    '✅ تم التفعيل',
                    'ستصلك تذكيرات يومية الساعة 6:00 صباحاً\nيمكنك تغيير الوقت من إعدادات الإشعارات',
                    [{ text: 'رائع' }]
                  );
                }
              },
            },
          ]
        );
      }, 1500);
    }
  };

  useEffect(() => {
    if (dailyIntentions.length > 0) {
      const today = new Date().getDate();
      setCurrentIntentionIndex(today % dailyIntentions.length);
    }
  }, [dailyIntentions]);

  const getFormattedDate = () => {
    const date = new Date();
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('ar-EG', options);
  };

  const handleIntentionRecited = async () => {
    if (dailyIntentions.length === 0) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTapCount(prev => prev + 1);
    setToastMessage('✨ زاد أجرك اليوم');
    setShowToast(true);

    const currentIntention = dailyIntentions[currentIntentionIndex];

    try {
      const today = new Date().toDateString();
      const existing = await AsyncStorage.getItem('recitedNiyyahs');
      const recitedList = existing ? JSON.parse(existing) : [];

      const newEntry = {
        id: Date.now(),
        title: currentIntention.title,
        date: today,
        time: 'يومي'
      };

      recitedList.push(newEntry);
      await AsyncStorage.setItem('recitedNiyyahs', JSON.stringify(recitedList));
      addRecitedNiyyah(newEntry);
    } catch (error) {
      console.error('Error saving recitation:', error);
    }

    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    Animated.timing(toastAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start(() => {
      setTimeout(() => {
        Animated.timing(toastAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start(() => {
          setShowToast(false);
        });
      }, 2500);
    });
  };

  const handleNewIntention = () => {
    if (dailyIntentions.length === 0) return;

    Haptics.selectionAsync();
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * dailyIntentions.length);
    } while (newIndex === currentIntentionIndex);

    Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
      setCurrentIntentionIndex(newIndex);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });

    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 1.05, duration: 150, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={[colors.beige.main, colors.beige.light, colors.white]} style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Link href="/notifications" asChild>
              <TouchableOpacity style={styles.headerButton}>
                <Ionicons name="notifications" size={22} color={colors.primary.main} />
              </TouchableOpacity>
            </Link>
            
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>نِيَّة</Text>
              <Text style={styles.headerSubtitle}>قِف لِحظة، واستحضِر نيّتك</Text>
            </View>

            <Link href="/favorites" asChild>
              <TouchableOpacity style={styles.headerButton}>
                <Ionicons name="heart" size={22} color={colors.gold.main} />
              </TouchableOpacity>
            </Link>
          </View>

          {/* Date Card */}
          <View style={styles.dateCard}>
            <Ionicons name="calendar-outline" size={20} color={colors.primary.main} />
            <Text style={styles.dateText}>{getFormattedDate()}</Text>
          </View>

          {/* Main Intention Card */}
          <View style={styles.intentionCardContainer}>
            <LinearGradient colors={[colors.white, colors.beige.main]} style={styles.intentionCard}>
              {/* Decorative Islamic Pattern */}
              <View style={styles.decorTop}>
                <Ionicons name="moon" size={40} color={colors.primary.main} />
              </View>
              <View style={styles.decorBottom}>
                <Ionicons name="star" size={30} color={colors.gold.main} />
              </View>

              {/* Title */}
              <View style={styles.titleContainer}>
                <View style={styles.titleDecor}>
                  <Ionicons name="moon" size={24} color={colors.primary.main} />
                  <View style={[styles.dot, { backgroundColor: colors.gold.main }]} />
                  <Ionicons name="star" size={18} color={colors.gold.main} />
                  <View style={[styles.dot, { backgroundColor: colors.gold.main }]} />
                  <Ionicons name="moon" size={24} color={colors.primary.main} />
                </View>
                <Text style={styles.titleText}>نية اليوم 🌸</Text>
              </View>

              {/* Intention Text */}
              <Animated.View style={[styles.intentionTextContainer, { opacity: fadeAnim }]}>
                <Text style={styles.intentionText}>
                  {dailyIntentions[currentIntentionIndex]?.text || 'جاري تحميل النية...'}
                </Text>
              </Animated.View>

              {/* Action Buttons */}
              <View style={styles.buttonsRow}>
                <Animated.View style={[styles.buttonWrapper, { transform: [{ scale: buttonScale }] }]}>
                  <TouchableOpacity
                    onPress={handleIntentionRecited}
                    activeOpacity={0.8}
                    style={styles.reciteButton}
                  >
                    <LinearGradient
                      colors={[colors.primary.main, colors.primary.light]}
                      style={styles.buttonGradient}
                    >
                      <Ionicons name="checkmark-circle" size={24} color={colors.white} />
                      <Text style={styles.buttonText}>استحضرت النية ✓</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={[styles.buttonWrapper, { transform: [{ scale: buttonScale }] }]}>
                  <TouchableOpacity
                    onPress={handleNewIntention}
                    activeOpacity={0.8}
                    style={styles.newButton}
                  >
                    <LinearGradient
                      colors={[colors.gold.main, colors.gold.dark]}
                      style={styles.buttonGradient}
                    >
                      <Ionicons name="refresh" size={24} color={colors.white} />
                      <Text style={styles.buttonText}>نية جديدة ↻</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {/* Tap Count Badge */}
              {tapCount > 0 && (
                <View style={styles.badgeContainer}>
                  <LinearGradient colors={[colors.primary.lighter, colors.primary.lightest]} style={styles.badge}>
                    <Text style={styles.badgeText}>
                      ✨ استحضرت {tapCount} مرات اليوم
                    </Text>
                  </LinearGradient>
                </View>
              )}
            </LinearGradient>
          </View>

          {/* Navigation Cards */}
          <View style={styles.navContainer}>
            <Text style={styles.navTitle}>استكشف 🌟</Text>
            
            <View style={styles.navRow}>
              <Link href="/diary" asChild style={styles.navCardWrapper}>
                <TouchableOpacity>
                  <LinearGradient colors={[colors.primary.main, colors.primary.light]} style={styles.navCard}>
                    <Ionicons name="list" size={32} color={colors.white} />
                    <Text style={styles.navCardTitle}>النيات المصنفة</Text>
                    <Text style={styles.navCardSubtitle}>تصفح حسب الفئة</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Link>

              <Link href="/diary" asChild style={styles.navCardWrapper}>
                <TouchableOpacity>
                  <LinearGradient colors={[colors.gold.main, colors.gold.dark]} style={styles.navCard}>
                    <Ionicons name="book" size={32} color={colors.white} />
                    <Text style={styles.navCardTitle}>دفتر النيات</Text>
                    <Text style={styles.navCardSubtitle}>سجل نياتك</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Link>
            </View>

            {/* Add Custom Niyyah Card */}
            <Link href="/add-niyyah" asChild style={{ width: '100%', marginTop: 16 }}>
              <TouchableOpacity>
                <LinearGradient 
                  colors={['#9333EA', '#7C3AED']} 
                  style={[styles.navCard, { width: '100%' }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="add-circle" size={32} color={colors.white} />
                  <Text style={styles.navCardTitle}>أضف نيتك الخاصة ✨</Text>
                  <Text style={styles.navCardSubtitle}>اكتب نية مخصصة</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>

        {/* Toast Message */}
        {showToast && (
          <Animated.View style={[styles.toast, { opacity: toastAnim }]}>
            <LinearGradient colors={[colors.primary.main, colors.primary.light]} style={styles.toastGradient}>
              <Ionicons name="checkmark-circle" size={24} color={colors.white} />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </LinearGradient>
          </Animated.View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.beige.light,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.gold.lighter,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.dark.lighter,
    marginTop: 2,
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.primary.lightest,
  },
  dateCard: {
    marginHorizontal: 24,
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    color: colors.primary.main,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  intentionCardContainer: {
    marginHorizontal: 24,
    marginTop: 24,
  },
  intentionCard: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  decorTop: {
    position: 'absolute',
    top: 16,
    right: 16,
    opacity: 0.1,
  },
  decorBottom: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    opacity: 0.1,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  titleDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 12,
  },
  titleText: {
    color: colors.primary.dark,
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  intentionTextContainer: {
    backgroundColor: 'rgba(240, 253, 244, 0.5)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  intentionText: {
    color: colors.dark.main,
    fontSize: 20,
    lineHeight: 36,
    textAlign: 'right',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  buttonWrapper: {
    flex: 1,
  },
  reciteButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  newButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  badgeContainer: {
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  badgeText: {
    color: colors.primary.dark,
    fontSize: 14,
    fontWeight: '600',
  },
  navContainer: {
    marginHorizontal: 24,
    marginTop: 24,
    marginBottom: 32,
  },
  navTitle: {
    color: colors.primary.dark,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'right',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  navCardWrapper: {
    flex: 1,
  },
  navCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  navCardTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  navCardSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 4,
  },
  toast: {
    position: 'absolute',
    bottom: 96,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  toastGradient: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  toastText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 12,
  },
});
