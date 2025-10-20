import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, I18nManager, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNiyyahStore } from '../stores/niyyahStore';

I18nManager.forceRTL(true);

const { width } = Dimensions.get('window');

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04', rich: '#B8860B' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C' },
  teal: { main: '#0D9488', light: '#5EEAD4', lighter: '#CCFBF1' },
  blue: { main: '#3B82F6', light: '#93C5FD', lighter: '#DBEAFE' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

const categoryIcons: { [key: string]: any } = {
  'عبادات': 'moon',
  'معاملات': 'people',
  'أخلاق': 'heart',
  'دعاء': 'hand-left',
  'علم': 'book',
  'عامة': 'list',
};

const categoryColors: { [key: string]: [string, string] } = {
  'عبادات': [colors.primary.main, colors.primary.light],
  'معاملات': [colors.teal.main, colors.teal.light],
  'أخلاق': [colors.burgundy.main, colors.burgundy.light],
  'دعاء': [colors.gold.rich, colors.gold.main],
  'علم': [colors.blue.main, colors.blue.light],
  'عامة': [colors.primary.dark, colors.primary.main],
};

export default function Categories() {
  const [selectedCategory, setSelectedCategory] = useState('عبادات');
  const { categories, fetchCategories } = useNiyyahStore();

  useEffect(() => {

    fetchCategories();
  }, []); 

  const categoryList = Object.keys(categories);
  const selectedCategoryData = categories[selectedCategory] || [];

  const handleCategoryPress = (category: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCategory(category);
  };

  const renderCategoryTab = ({ item }: { item: string }) => {
    const isSelected = item === selectedCategory;
    const icon = categoryIcons[item] || 'star';
    const gradientColors = categoryColors[item] || [colors.primary.main, colors.primary.light];

    return (
      <TouchableOpacity 
        onPress={() => handleCategoryPress(item)}
        style={styles.categoryTabWrapper}
        activeOpacity={0.7}
      >
        {isSelected ? (
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.categoryTabSelected}
          >
            <Ionicons name={icon} size={20} color={colors.white} />
            <Text style={styles.categoryTextSelected}>{item}</Text>
            <View style={styles.selectedIndicator} />
          </LinearGradient>
        ) : (
          <View style={styles.categoryTab}>
            <Ionicons name={icon} size={18} color={colors.dark.lighter} />
            <Text style={styles.categoryText}>{item}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderNiyyahCard = ({ item, index }: { item: any; index: number }) => {
    const gradientColors = categoryColors[selectedCategory] || [colors.primary.main, colors.primary.light];

    return (
      <Link href={`/niyyah/${item.id}`} asChild>
        <TouchableOpacity 
          style={styles.cardWrapper}
          activeOpacity={0.9}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
        >
          <View style={styles.card}>
            <LinearGradient
              colors={[colors.white, colors.ivory.light]}
              style={styles.cardGradient}
            >
              {/* الشريط الجانبي الملون */}
              <LinearGradient
                colors={gradientColors}
                style={styles.cardStripe}
              />

              {/* أيقونة الفئة */}
              <View style={styles.cardIconContainer}>
                <LinearGradient
                  colors={[gradientColors[1], gradientColors[0]]}
                  style={styles.cardIconGradient}
                >
                  <Ionicons name={categoryIcons[selectedCategory] || 'star'} size={20} color={colors.white} />
                </LinearGradient>
              </View>

              {/* المحتوى */}
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  <View style={styles.cardNumber}>
                    <Text style={styles.cardNumberText}>{index + 1}</Text>
                  </View>
                </View>

                <Text style={styles.cardText} numberOfLines={3}>{item.text}</Text>

                {/* زر القراءة */}
                <View style={styles.readMoreContainer}>
                  <LinearGradient
                    colors={[gradientColors[0], gradientColors[1], gradientColors[0]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.readMoreButton}
                  >
                    <Text style={styles.readMoreText}>اقرأ المزيد</Text>
                    <Ionicons name="arrow-back" size={16} color={colors.white} />
                  </LinearGradient>
                </View>
              </View>

              {/* زخرفة */}
              <View style={styles.cardDecoration}>
                <View style={[styles.decorCircle, { backgroundColor: gradientColors[0], opacity: 0.1 }]} />
                <View style={[styles.decorCircle, { backgroundColor: gradientColors[1], opacity: 0.15 }]} />
              </View>
            </LinearGradient>
          </View>
        </TouchableOpacity>
      </Link>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient 
        colors={[colors.ivory.dark, colors.ivory.light, colors.white]} 
        style={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={categoryColors[selectedCategory] || [colors.primary.main, colors.primary.light]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerIcon}>
                <Ionicons name="grid" size={28} color={colors.white} />
              </View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitle}>النيات المصنفة</Text>
                <Text style={styles.headerSubtitle}>
                  {selectedCategoryData.length} نية في {selectedCategory}
                </Text>
              </View>
            </View>
            {/* زخرفة Header */}
            <View style={styles.headerDecor}>
              <Ionicons name="star" size={16} color={colors.white} style={{ opacity: 0.3 }} />
              <Ionicons name="sparkles" size={14} color={colors.white} style={{ opacity: 0.2, marginHorizontal: 8 }} />
              <Ionicons name="star" size={12} color={colors.white} style={{ opacity: 0.25 }} />
            </View>
          </LinearGradient>
        </View>

        {/* Category Tabs */}
        <View style={styles.tabsContainer}>
          <FlatList
            data={categoryList}
            renderItem={renderCategoryTab}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsList}
          />
        </View>

        {/* Niyyah Cards */}
        <FlatList
          data={selectedCategoryData}
          renderItem={renderNiyyahCard}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.cardsList}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <LinearGradient
                colors={[colors.ivory.light, colors.white]}
                style={styles.emptyCard}
              >
                <Ionicons name="folder-open-outline" size={64} color={colors.gold.main} />
                <Text style={styles.emptyTitle}>لا توجد نيات في هذه الفئة</Text>
                <Text style={styles.emptySubtitle}>جرب فئة أخرى</Text>
              </LinearGradient>
            </View>
          }
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: colors.ivory.dark 
  },
  container: { 
    flex: 1 
  },
  header: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerGradient: {
    paddingTop: 20,
    paddingBottom: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
  },
  headerDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsContainer: {
    paddingVertical: 20,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  tabsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryTabWrapper: {
    marginHorizontal: 6,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: colors.ivory.light,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.ivory.dark,
  },
  categoryTabSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  categoryText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.dark.light,
  },
  categoryTextSelected: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.white,
  },
  selectedIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.white,
    marginRight: 4,
  },
  cardsList: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  cardGradient: {
    padding: 20,
    minHeight: 160,
  },
  cardStripe: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  cardIconContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  cardIconGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    marginLeft: 60,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary.dark,
    flex: 1,
    marginLeft: 12,
    lineHeight: 26,
  },
  cardNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.gold.lighter,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold.light,
  },
  cardNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.gold.dark,
  },
  cardText: {
    fontSize: 14,
    color: colors.dark.light,
    lineHeight: 22,
    marginBottom: 16,
  },
  readMoreContainer: {
    alignItems: 'flex-end',
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  readMoreText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.white,
  },
  cardDecoration: {
    position: 'absolute',
    left: -30,
    bottom: -30,
    flexDirection: 'row',
  },
  decorCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginHorizontal: -20,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark.main,
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.dark.lighter,
  },
});
