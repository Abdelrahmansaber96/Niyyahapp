import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, I18nManager, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NiyyahItem, useNiyyahStore } from '../../stores/niyyahStore';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  purple: { main: '#9333EA', light: '#A855F7', lighter: '#C4B5FD', lightest: '#F3E8FF' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function CustomNiyyahDetail() {
  const { id } = useLocalSearchParams();
  const [niyyah, setNiyyah] = useState<NiyyahItem | null>(null);
  const { customNiyyahs, deleteCustomNiyyah, loadCustomNiyyahs } = useNiyyahStore();

  useEffect(() => {
    loadCustomNiyyahs();
  }, []);

  useEffect(() => {
    if (id && customNiyyahs.length > 0) {
      const found = customNiyyahs.find(item => item.id === parseInt(id as string));
      if (found) {
        setNiyyah(found);
      }
    }
  }, [id, customNiyyahs]);

  const handleDelete = () => {
    if (!niyyah) return;
    
    Alert.alert(
      'حذف النية',
      `هل أنت متأكد من حذف "${niyyah.title}"؟\n\nسيتم حذفها نهائياً ولن تتمكن من استرجاعها.`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await deleteCustomNiyyah(niyyah.id);
            router.back();
            Alert.alert('✓', 'تم حذف النية بنجاح');
          },
        },
      ]
    );
  };

  if (!niyyah) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient colors={[colors.purple.lightest, colors.white]} style={styles.loadingGradient}>
          <View style={styles.loadingSpinner}>
            <Ionicons name="hourglass-outline" size={48} color={colors.purple.main} />
          </View>
          <Text style={styles.loadingText}>جاري تحميل النية...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.safeArea}>
      <LinearGradient colors={[colors.purple.lightest, colors.ivory.light, colors.white]} style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={24} color={colors.purple.main} />
            </TouchableOpacity>
            <View style={styles.headerBadge}>
              <Ionicons name="pencil" size={16} color={colors.purple.main} />
              <Text style={styles.headerBadgeText}>نية مخصصة</Text>
            </View>
            <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
              <Ionicons name="trash" size={22} color="#DC2626" />
            </TouchableOpacity>
          </View>

          {/* Main Card */}
          <View style={styles.mainCard}>
            <LinearGradient 
              colors={[colors.purple.main, colors.purple.light]} 
              style={styles.mainCardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Decorative Elements */}
              <View style={styles.decorTop}>
                <Ionicons name="star" size={40} color="rgba(255,255,255,0.3)" />
              </View>
              <View style={styles.decorBottom}>
                <Ionicons name="sparkles" size={30} color="rgba(255,255,255,0.3)" />
              </View>

              {/* Title */}
              <View style={styles.titleContainer}>
                <View style={styles.titleDecor}>
                  <View style={styles.decorLine} />
                  <Ionicons name="heart" size={20} color={colors.white} />
                  <View style={styles.decorLine} />
                </View>
                <Text style={styles.title}>{niyyah.title}</Text>
              </View>

              {/* Text */}
              <View style={styles.textContainer}>
                <Text style={styles.text}>{niyyah.text}</Text>
              </View>

              {/* Time Badge */}
              {niyyah.time && (
                <View style={styles.timeBadge}>
                  <Ionicons name="time-outline" size={16} color={colors.white} />
                  <Text style={styles.timeText}>{niyyah.time}</Text>
                </View>
              )}
            </LinearGradient>
          </View>

          {/* Hadith Card */}
          {niyyah.hadith && (
            <View style={styles.hadithCard}>
              <LinearGradient 
                colors={[colors.purple.lighter, colors.purple.lightest]} 
                style={styles.hadithGradient}
              >
                <View style={styles.hadithHeader}>
                  <Ionicons name="book" size={24} color={colors.purple.main} />
                  <Text style={styles.hadithTitle}>الدليل الشرعي</Text>
                </View>
                <Text style={styles.hadithText}>{niyyah.hadith}</Text>
              </LinearGradient>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={18} color={colors.purple.main} />
              <Text style={styles.infoLabel}>تاريخ الإضافة:</Text>
              <Text style={styles.infoValue}>
                {niyyah.createdAt ? new Date(niyyah.createdAt).toLocaleDateString('ar-EG') : 'غير محدد'}
              </Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity onPress={handleDelete} style={styles.deleteButtonLarge}>
              <LinearGradient 
                colors={['#DC2626', '#EF4444']} 
                style={styles.deleteButtonGradient}
              >
                <Ionicons name="trash" size={22} color={colors.white} />
                <Text style={styles.deleteButtonText}>حذف النية نهائياً</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.warningText}>
              ⚠️ الحذف نهائي ولا يمكن التراجع عنه
            </Text>
          </View>

          <View style={styles.bottomSpace} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.purple.lightest,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.purple.lightest,
  },
  loadingGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSpinner: {
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 18,
    color: colors.dark.main,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 50,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.purple.main,
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mainCard: {
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: colors.purple.main,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  mainCardGradient: {
    padding: 24,
    minHeight: 300,
    position: 'relative',
  },
  decorTop: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  decorBottom: {
    position: 'absolute',
    bottom: 20,
    left: 20,
  },
  titleContainer: {
    marginTop: 40,
    marginBottom: 24,
  },
  titleDecor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 12,
  },
  decorLine: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
    lineHeight: 38,
  },
  textContainer: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  text: {
    fontSize: 18,
    color: colors.white,
    textAlign: 'center',
    lineHeight: 32,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: colors.white,
    fontWeight: '600',
  },
  hadithCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  hadithGradient: {
    padding: 20,
  },
  hadithHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  hadithTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.purple.main,
  },
  hadithText: {
    fontSize: 15,
    color: colors.dark.main,
    lineHeight: 26,
    textAlign: 'right',
  },
  infoCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.dark.light,
  },
  infoValue: {
    fontSize: 14,
    color: colors.dark.main,
    fontWeight: '600',
  },
  actionsContainer: {
    marginHorizontal: 20,
    marginTop: 30,
  },
  deleteButtonLarge: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  deleteButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  deleteButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  warningText: {
    fontSize: 13,
    color: colors.dark.lighter,
    textAlign: 'center',
    marginTop: 12,
  },
  bottomSpace: {
    height: 40,
  },
});
