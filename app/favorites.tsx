import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, I18nManager, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NiyyahItem, useNiyyahStore } from '../stores/niyyahStore';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04', rich: '#B8860B' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C', lighter: '#FFC0CB' },
  purple: { main: '#9333EA', light: '#A855F7' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function Favorites() {
  const { categories, favorites, customNiyyahs, loadFavorites, loadCustomNiyyahs, toggleFavorite, deleteCustomNiyyah } = useNiyyahStore();
  const [favoriteNiyyahs, setFavoriteNiyyahs] = useState<NiyyahItem[]>([]);
  const [allNiyyahs, setAllNiyyahs] = useState<NiyyahItem[]>([]);

  useEffect(() => {
    loadFavorites();
    loadCustomNiyyahs();
  }, []);

  useEffect(() => {
    // Combine all niyyahs from categories and custom niyyahs
    const categoryNiyyahs = Object.values(categories).flat() as NiyyahItem[];
    const combined = [...categoryNiyyahs, ...customNiyyahs];
    setAllNiyyahs(combined);

    // Filter favorites
    const favs = combined.filter(n => favorites.includes(n.id));
    setFavoriteNiyyahs(favs);
  }, [categories, favorites, customNiyyahs]);

  const handleDeleteCustom = (item: NiyyahItem) => {
    Alert.alert(
      'حذف النية',
      `هل أنت متأكد من حذف "${item.title}"؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await deleteCustomNiyyah(item.id);
          },
        },
      ]
    );
  };

  const renderFavoriteCard = ({ item, index }: { item: NiyyahItem; index: number }) => (
    <TouchableOpacity 
      style={styles.cardContainer}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (item.isCustom) {
          // Navigate to custom niyyah detail page
          router.push(`/custom-niyyah/${item.id}` as any);
        } else {
          router.push(`/niyyah/${item.id}`);
        }
      }}
      onLongPress={() => {
        if (item.isCustom) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          handleDeleteCustom(item);
        }
      }}
    >
      <LinearGradient
        colors={item.isCustom 
          ? [colors.purple.light, colors.purple.main]
          : index % 2 === 0 
            ? [colors.white, colors.ivory.light] 
            : [colors.ivory.light, colors.white]
        }
        style={styles.card}
      >
        <View style={styles.heartContainer}>
          <LinearGradient colors={[colors.burgundy.main, colors.burgundy.light]} style={styles.heartGradient}>
            <View style={styles.heartBorder}>
              <Ionicons name="heart" size={24} color={colors.white} />
            </View>
          </LinearGradient>
        </View>
        
        {item.isCustom && (
          <View style={styles.customBadge}>
            <Ionicons name="pencil" size={14} color={colors.white} />
            <Text style={styles.customBadgeText}>مخصصة</Text>
          </View>
        )}
        
        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, item.isCustom && { color: colors.white }]}>
            {item.title}
          </Text>
          <Text style={[styles.cardText, item.isCustom && { color: colors.white }]} numberOfLines={3}>
            {item.text}
          </Text>
          <View style={styles.bottomDecor}>
            <View style={[styles.decorDot, item.isCustom && { backgroundColor: colors.white }]} />
            <View style={[styles.decorLine, item.isCustom && { backgroundColor: 'rgba(255,255,255,0.5)' }]} />
            <View style={[styles.decorDot, item.isCustom && { backgroundColor: colors.white }]} />
          </View>
        </View>
        <View style={styles.cornerDecorTL} />
        <View style={styles.cornerDecorBR} />
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.container}>
        {/* Header with Add Button */}
        <View style={styles.pageHeader}>
          <View style={styles.headerTitleContainer}>
            <Ionicons name="heart" size={28} color={colors.burgundy.main} />
            <Text style={styles.pageTitle}>المفضلة والنيات المخصصة</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/add-niyyah')} style={styles.addButton}>
            <LinearGradient colors={[colors.purple.main, colors.purple.light]} style={styles.addButtonGradient}>
              <Ionicons name="add" size={24} color={colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.gridContainer}>
          <FlatList
            data={favoriteNiyyahs}
            renderItem={renderFavoriteCard}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyCard}>
                  <LinearGradient colors={[colors.burgundy.lighter, colors.gold.lighter]} style={styles.emptyIconContainer}>
                    <Ionicons name="heart-outline" size={64} color={colors.burgundy.main} />
                  </LinearGradient>
                  <Text style={styles.emptyTitle}>لا توجد مفضلات بعد</Text>
                  <Text style={styles.emptySubtitle}>اضغط على القلب في أي نية لإضافتها للمفضلات</Text>
                  <TouchableOpacity onPress={() => router.push('/add-niyyah')} style={styles.emptyButton}>
                    <LinearGradient colors={[colors.purple.main, colors.purple.light]} style={styles.emptyButtonGradient}>
                      <Ionicons name="add-circle" size={20} color={colors.white} />
                      <Text style={styles.emptyButtonText}>أضف نيتك الأولى</Text>
                    </LinearGradient>
                  </TouchableOpacity>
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
  pageHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 16,
    paddingTop: 50,
  },
  headerTitleContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12 
  },
  pageTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: colors.dark.main 
  },
  addButton: { 
    borderRadius: 20, 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonGradient: { 
    width: 44, 
    height: 44, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  customBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  customBadgeText: {
    fontSize: 11,
    color: colors.white,
    fontWeight: '600',
  },
  header: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5 },
  headerGradient: { paddingHorizontal: 24, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, position: 'relative' },
  backButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  backButtonInner: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.gold.light, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  titleContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 12 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: colors.white, textShadowColor: 'rgba(0, 0, 0, 0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  headerSubtitle: { fontSize: 12, color: colors.ivory.light },
  diaryButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  diaryButtonInner: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.primary.lighter, alignItems: 'center', justifyContent: 'center' },
  headerWave: { position: 'absolute', bottom: -1, left: 0, right: 0, height: 8, backgroundColor: colors.gold.main, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, opacity: 0.3 },
  gridContainer: { flex: 1, paddingTop: 10 },
  row: { paddingHorizontal: 16, gap: 12 },
  listContent: { paddingBottom: 24 },
  cardContainer: { flex: 1, marginBottom: 12 },
  card: { borderRadius: 20, padding: 16, minHeight: 180, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4, position: 'relative', overflow: 'hidden' },
  heartContainer: { position: 'absolute', top: 12, left: 12, zIndex: 1 },
  heartGradient: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3, elevation: 3 },
  heartBorder: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  cardContent: { marginTop: 48, zIndex: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 8, textAlign: 'right' },
  cardText: { fontSize: 13, color: colors.dark.light, lineHeight: 20, textAlign: 'right', marginBottom: 12 },
  bottomDecor: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  decorDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold.main },
  decorLine: { width: 40, height: 2, backgroundColor: colors.gold.light, marginHorizontal: 8 },
  cornerDecorTL: { position: 'absolute', top: 8, left: 8, width: 16, height: 16, borderTopWidth: 2, borderLeftWidth: 2, borderColor: colors.gold.light, borderTopLeftRadius: 8 },
  cornerDecorBR: { position: 'absolute', bottom: 8, right: 8, width: 16, height: 16, borderBottomWidth: 2, borderRightWidth: 2, borderColor: colors.gold.light, borderBottomRightRadius: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 100, paddingHorizontal: 40 },
  emptyCard: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 24, padding: 40, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  emptyIconContainer: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 4, borderColor: colors.burgundy.light },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: colors.dark.main, marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, color: colors.dark.lighter, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  emptyButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.purple.main,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 8,
  },
  emptyButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
