import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, I18nManager, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NiyyahItem, useNiyyahStore } from '../../stores/niyyahStore';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function NiyyahDetail() {
  const { id } = useLocalSearchParams();
  const [niyyah, setNiyyah] = useState<NiyyahItem | null>(null);
  const { categories, addRecitedNiyyah, toggleFavorite, isFavorite, loadFavorites } = useNiyyahStore();
  
  const currentlyFavorited = niyyah ? isFavorite(niyyah.id) : false;

  useEffect(() => {
    loadFavorites();
  }, []);

  useEffect(() => {
    const loadNiyyah = () => {
      for (const category of Object.values(categories)) {
        if (Array.isArray(category)) {
          const found = category.find(item => item.id === parseInt(id as string));
          if (found) {
            setNiyyah(found);
            break;
          }
        }
      }
    };

    if (id && Object.keys(categories).length > 0) {
      loadNiyyah();
    }
  }, [id, categories]);

  const handleFavorite = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!niyyah) return;

    await toggleFavorite(niyyah.id);
    
    if (currentlyFavorited) {
      Alert.alert('✓', 'تم إزالة النية من المفضلة');
    } else {
      Alert.alert('♥', 'تم إضافة النية إلى المفضلة');
    }
  };

  const handleRecite = async () => {
    if (!niyyah) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const today = new Date().toDateString();
      const existing = await AsyncStorage.getItem('recitedNiyyahs');
      const recitedList = existing ? JSON.parse(existing) : [];

      const newEntry = {
        id: niyyah.id,
        title: niyyah.title,
        date: today,
        time: niyyah.time
      };

      recitedList.push(newEntry);
      await AsyncStorage.setItem('recitedNiyyahs', JSON.stringify(recitedList));
      addRecitedNiyyah(newEntry);
      Alert.alert('تم بنجاح ✅', 'تم تسجيل النية في دفترك اليومي');
    } catch (error) {
      console.error('Error saving recitation:', error);
      Alert.alert('خطأ', 'حدث خطأ في حفظ النية');
    }
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('مشاركة', `مشاركة النية: ${niyyah?.title}`, [{ text: 'حسناً' }]);
  };

  if (!niyyah) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <LinearGradient colors={[colors.ivory.dark, colors.white]} style={styles.loadingGradient}>
          <View style={styles.loadingSpinner}>
            <Ionicons name="hourglass-outline" size={48} color={colors.gold.main} />
          </View>
          <Text style={styles.loadingText}>جاري تحميل النية...</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.mainCard}>
            <LinearGradient colors={[colors.white, colors.ivory.light]} style={styles.cardGradient}>
              <View style={styles.ornamentTop}>
                <View style={styles.ornamentCorner} />
                <View style={styles.ornamentCenter}>
                  <View style={styles.ornamentDot} />
                  <View style={styles.ornamentLine} />
                  <View style={styles.ornamentDot} />
                </View>
                <View style={[styles.ornamentCorner, styles.ornamentCornerFlip]} />
              </View>

              <View style={styles.titleSection}>
                <Text style={styles.niyyahTitle}>{niyyah.title}</Text>
              </View>

              <View style={styles.timeBadge}>
                <LinearGradient colors={[colors.gold.main, colors.gold.light]} style={styles.timeBadgeGradient}>
                  <Ionicons name="time" size={16} color={colors.white} />
                  <Text style={styles.timeBadgeText}>{niyyah.time}</Text>
                </LinearGradient>
              </View>

              <View style={styles.textContainer}>
                <View style={styles.quoteDecorTop}>
                  <Text style={styles.quoteSymbol}>﴿</Text>
                </View>
                <Text style={styles.niyyahText}>{niyyah.text}</Text>
                <View style={styles.quoteDecorBottom}>
                  <Text style={styles.quoteSymbol}>﴾</Text>
                </View>
              </View>

              <View style={styles.ornamentBottom}>
                <View style={styles.ornamentDot} />
                <View style={styles.ornamentLine} />
                <View style={styles.ornamentDot} />
              </View>
            </LinearGradient>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={handleRecite} style={styles.primaryButton}>
              <LinearGradient colors={[colors.primary.main, colors.primary.light]} style={styles.buttonGradient}>
                <Ionicons name="checkmark-circle" size={24} color={colors.white} />
                <Text style={styles.primaryButtonText}>استحضرت هذه النية ✅</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secondaryButtons}>
              <TouchableOpacity onPress={handleShare} style={styles.secondaryButton}>
                <LinearGradient colors={[colors.gold.lighter, colors.gold.light]} style={styles.secondaryButtonGradient}>
                  <Ionicons name="share-social" size={20} color={colors.gold.dark} />
                  <Text style={styles.secondaryButtonText}>مشاركة</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleFavorite} style={styles.secondaryButton}>
                <LinearGradient colors={[colors.burgundy.main, colors.burgundy.light]} style={styles.secondaryButtonGradient}>
                  <Ionicons name={currentlyFavorited ? "heart" : "heart-outline"} size={20} color={colors.white} />
                  <Text style={[styles.secondaryButtonText, { color: colors.white }]}>{currentlyFavorited ? 'مفضلة' : 'إضافة'}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {niyyah.hadith && (
            <View style={styles.hadithCard}>
              <LinearGradient colors={[colors.gold.lighter, colors.ivory.light]} style={styles.hadithGradient}>
                <View style={styles.hadithHeader}>
                  <Ionicons name="book" size={24} color={colors.gold.dark} />
                  <Text style={styles.hadithTitle}>نصيحة نبوية</Text>
                </View>
                <Text style={styles.hadithText}>{niyyah.hadith}</Text>
                <Text style={styles.hadithSource}>صحيح البخاري</Text>
              </LinearGradient>
            </View>
          )}

          <View style={styles.bottomSpace} />
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1 },
  loadingGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingSpinner: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  loadingText: { fontSize: 16, color: colors.dark.light },
  safeArea: { flex: 1, backgroundColor: colors.ivory.dark },
  container: { flex: 1 },
  header: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5 },
  headerGradient: { paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  headerButtonInner: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.primary.lighter, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: colors.white },
  headerSubtitle: { fontSize: 11, color: colors.ivory.light, marginTop: 2 },
  scrollView: { flex: 1 },
  mainCard: { marginHorizontal: 20, marginTop: 24, marginBottom: 16 },
  cardGradient: { borderRadius: 24, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 6 },
  ornamentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  ornamentCorner: { width: 20, height: 20, borderTopWidth: 3, borderLeftWidth: 3, borderColor: colors.gold.main, borderTopLeftRadius: 8 },
  ornamentCornerFlip: { borderTopWidth: 3, borderLeftWidth: 0, borderRightWidth: 3, borderTopLeftRadius: 0, borderTopRightRadius: 8 },
  ornamentCenter: { flexDirection: 'row', alignItems: 'center' },
  ornamentDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold.main },
  ornamentLine: { width: 40, height: 2, backgroundColor: colors.gold.light, marginHorizontal: 8 },
  titleSection: { alignItems: 'center', marginBottom: 16 },
  niyyahTitle: { fontSize: 26, fontWeight: 'bold', color: colors.primary.dark, textAlign: 'center', lineHeight: 40 },
  timeBadge: { alignItems: 'center', marginBottom: 24 },
  timeBadgeGradient: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  timeBadgeText: { fontSize: 14, fontWeight: 'bold', color: colors.white },
  textContainer: { marginVertical: 16, position: 'relative' },
  quoteDecorTop: { position: 'absolute', top: -8, right: 0 },
  quoteDecorBottom: { position: 'absolute', bottom: -8, left: 0 },
  quoteSymbol: { fontSize: 32, color: colors.gold.main, opacity: 0.5 },
  niyyahText: { fontSize: 18, color: colors.dark.main, lineHeight: 32, textAlign: 'right', paddingHorizontal: 8 },
  ornamentBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  actionButtons: { marginHorizontal: 20, marginBottom: 16 },
  primaryButton: { marginBottom: 12 },
  buttonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 16, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 },
  primaryButtonText: { fontSize: 18, fontWeight: 'bold', color: colors.white },
  secondaryButtons: { flexDirection: 'row', gap: 12 },
  secondaryButton: { flex: 1 },
  secondaryButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  secondaryButtonText: { fontSize: 14, fontWeight: '600', color: colors.gold.dark },
  hadithCard: { marginHorizontal: 20, marginBottom: 16 },
  hadithGradient: { borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  hadithHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  hadithTitle: { fontSize: 18, fontWeight: 'bold', color: colors.gold.dark },
  hadithText: { fontSize: 15, color: colors.dark.main, lineHeight: 26, textAlign: 'right', marginBottom: 12 },
  hadithSource: { fontSize: 13, color: colors.gold.dark, textAlign: 'right', fontStyle: 'italic' },
  bottomSpace: { height: 24 },
});
