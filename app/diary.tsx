import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { Alert, FlatList, I18nManager, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useNiyyahStore } from '../stores/niyyahStore';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C' },
  red: { main: '#dc2626', light: '#fef2f2', lighter: '#fee2e2' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function Diary() {
  const { recitedNiyyahs, currentStreak, totalDays, clearRecitedNiyyahs, setRecitedNiyyahs } = useNiyyahStore();

  useEffect(() => {
    // Only load once when component mounts
    loadRecitedNiyyahs();
  }, []); // Empty dependency array - only runs once on mount

  const loadRecitedNiyyahs = async () => {
    try {
      // Only load if store is empty to prevent duplicates
      if (recitedNiyyahs.length > 0) return;
      
      const stored = await AsyncStorage.getItem('recitedNiyyahs');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Use setRecitedNiyyahs to replace (not add to) the array
        setRecitedNiyyahs(parsed);
      }
    } catch (error) {
      console.error('Error loading recited niyyahs:', error);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'مسح السجل',
      'هل أنت متأكد من مسح جميع النيات المسجلة؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'مسح',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('recitedNiyyahs');
            clearRecitedNiyyahs();
          },
        },
      ]
    );
  };

  const renderRecitedItem = ({ item, index }: { item: any; index: number }) => (
    <View style={styles.itemContainer}>
      <LinearGradient
        colors={index % 2 === 0 ? [colors.white, colors.ivory.light] : [colors.ivory.light, colors.white]}
        style={styles.itemCard}
      >
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleRow}>
            <View style={styles.checkIconContainer}>
              <LinearGradient colors={[colors.primary.main, colors.primary.light]} style={styles.checkIconGradient}>
                <Ionicons name="checkmark-circle" size={24} color={colors.white} />
              </LinearGradient>
            </View>
            <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
          </View>
          <View style={styles.timeBadge}>
            <LinearGradient colors={[colors.gold.lighter, colors.gold.light]} style={styles.timeBadgeGradient}>
              <Ionicons name="time-outline" size={14} color={colors.gold.dark} />
              <Text style={styles.timeBadgeText}>{item.time}</Text>
            </LinearGradient>
          </View>
        </View>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.primary.light} />
          <Text style={styles.dateText}>{item.date}</Text>
        </View>
        <View style={styles.itemDecor}>
          <View style={styles.decorDot} />
          <View style={styles.decorLine} />
          <View style={styles.decorDot} />
        </View>
      </LinearGradient>
    </View>
  );

  const renderAchievementBadge = (label: string, emoji: string, condition: boolean) => {
    if (!condition) return null;
    return (
      <View style={styles.badgeContainer}>
        <LinearGradient colors={[colors.gold.lighter, colors.gold.light]} style={styles.badgeGradient}>
          <Text style={styles.badgeText}>{emoji} {label}</Text>
        </LinearGradient>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.container}>
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <LinearGradient colors={[colors.red.light, colors.red.lighter]} style={styles.statGradient}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="flame" size={32} color={colors.red.main} />
                </View>
                <Text style={styles.statNumber}>{currentStreak}</Text>
                <Text style={styles.statLabel}>أيام متتالية</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient colors={[colors.primary.lightest, colors.primary.lighter]} style={styles.statGradient}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="calendar" size={32} color={colors.primary.main} />
                </View>
                <Text style={styles.statNumber}>{totalDays}</Text>
                <Text style={styles.statLabel}>إجمالي الأيام</Text>
              </LinearGradient>
            </View>
          </View>

          {(totalDays >= 7 || totalDays >= 30 || currentStreak >= 10) && (
            <View style={styles.achievementCard}>
              <Text style={styles.achievementTitle}>🏅 إنجازاتك</Text>
              <View style={styles.achievementRow}>
                {renderAchievementBadge('أسبوع كامل', '🌟', totalDays >= 7)}
                {renderAchievementBadge('شهر كامل', '🏆', totalDays >= 30)}
                {renderAchievementBadge('عشرة أيام', '🔥', currentStreak >= 10)}
              </View>
            </View>
          )}
        </View>

        <View style={styles.listSection}>
          <Text style={styles.listTitle}>النيات المستحضرة</Text>
          <FlatList
            data={recitedNiyyahs.slice().reverse()}
            renderItem={renderRecitedItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyCard}>
                  <LinearGradient colors={[colors.gold.lighter, colors.ivory.light]} style={styles.emptyIconContainer}>
                    <Ionicons name="book-outline" size={64} color={colors.gold.main} />
                  </LinearGradient>
                  <Text style={styles.emptyTitle}>لم تستحضر أي نية بعد</Text>
                  <Text style={styles.emptySubtitle}>ابدأ رحلتك اليوم واستحضر نياتك الأولى</Text>
                </View>
              </View>
            }
          />
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory.dark },
  container: { flex: 1 },
  header: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5 },
  headerGradient: { paddingHorizontal: 24, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  headerButtonInner: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.primary.lighter, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: colors.white, textShadowColor: 'rgba(0, 0, 0, 0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  headerSubtitle: { fontSize: 12, color: colors.ivory.light },
  deleteButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  deleteButtonInner: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.red.lighter, alignItems: 'center', justifyContent: 'center' },
  statsSection: { paddingHorizontal: 24, paddingTop: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1 },
  statGradient: { borderRadius: 20, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 },
  statIconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: '600', color: colors.primary.main, textAlign: 'center' },
  achievementCard: { backgroundColor: colors.white, borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, marginBottom: 8 },
  achievementTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 12, textAlign: 'right' },
  achievementRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeContainer: { marginBottom: 8 },
  badgeGradient: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  badgeText: { fontSize: 13, fontWeight: 'bold', color: colors.gold.dark, textAlign: 'center' },
  listSection: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 12, textAlign: 'right' },
  listContent: { paddingBottom: 24 },
  itemContainer: { marginBottom: 12 },
  itemCard: { borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 5, elevation: 4 },
  itemHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  itemTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: 12 },
  checkIconContainer: { marginLeft: 12 },
  checkIconGradient: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary.dark, flex: 1, textAlign: 'right' },
  timeBadge: { marginRight: 8 },
  timeBadgeGradient: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  timeBadgeText: { fontSize: 11, fontWeight: '600', color: colors.gold.dark },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingRight: 8 },
  dateText: { fontSize: 12, color: colors.primary.light, marginRight: 8, textAlign: 'right' },
  itemDecor: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  decorDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.gold.main },
  decorLine: { width: 30, height: 1.5, backgroundColor: colors.gold.light, marginHorizontal: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyCard: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 24, padding: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, maxWidth: 300 },
  emptyIconContainer: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 3, borderColor: colors.gold.light },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: colors.dark.main, marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, color: colors.dark.lighter, textAlign: 'center', lineHeight: 22 },
});
