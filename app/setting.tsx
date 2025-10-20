import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, I18nManager, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [arabicFont, setArabicFont] = useState(true);

  const handleAboutPress = () => {
    Alert.alert('عن التطبيق', 'تطبيق النية - استحضار النية قبل كل عمل\nالإصدار 1.0.0', [{ text: 'حسناً' }]);
  };

  const renderSettingItem = (icon: string, title: string, subtitle: string, hasSwitch: boolean, value?: boolean, onValueChange?: (value: boolean) => void, onPress?: () => void) => (
    <TouchableOpacity
      disabled={hasSwitch}
      onPress={onPress}
      style={styles.settingItem}
      activeOpacity={hasSwitch ? 1 : 0.7}
    >
      <View style={styles.settingContent}>
        <View style={styles.iconContainer}>
          <LinearGradient colors={[colors.primary.light, colors.primary.main]} style={styles.iconGradient}>
            <Ionicons name={icon as any} size={24} color={colors.white} />
          </LinearGradient>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        </View>
        {hasSwitch ? (
          <Switch
            value={value}
            onValueChange={onValueChange}
            trackColor={{ false: colors.dark.lighter, true: colors.gold.light }}
            thumbColor={value ? colors.gold.main : colors.white}
            ios_backgroundColor={colors.dark.lighter}
          />
        ) : (
          <Ionicons name="chevron-back" size={20} color={colors.dark.lighter} />
        )}
      </View>
      <View style={styles.divider} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.profileSection}>
            <LinearGradient colors={[colors.white, colors.ivory.light]} style={styles.profileCard}>
              <View style={styles.avatarContainer}>
                <LinearGradient colors={[colors.burgundy.main, colors.burgundy.light]} style={styles.avatarGradient}>
                  <Ionicons name="person" size={48} color={colors.white} />
                </LinearGradient>
              </View>
              <Text style={styles.profileName}>مستخدم التطبيق</Text>
              <Text style={styles.profileEmail}>user@niyyah.app</Text>
              <View style={styles.profileDecor}>
                <View style={styles.decorDot} />
                <View style={styles.decorLine} />
                <View style={styles.decorDot} />
              </View>
            </LinearGradient>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>التفضيلات</Text>
            <View style={styles.sectionCard}>
              {renderSettingItem('notifications', 'إعدادات الإشعارات', 'تخصيص التذكيرات اليومية', false, undefined, undefined, () => router.push('/notifications' as any))}
              {renderSettingItem('moon', 'الوضع الليلي', 'تفعيل الثيم الداكن', true, darkMode, setDarkMode)}
              {renderSettingItem('text', 'الخط العربي', 'استخدام خط عربي تقليدي', true, arabicFont, setArabicFont)}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>عام</Text>
            <View style={styles.sectionCard}>
              {renderSettingItem('information-circle', 'عن التطبيق', 'معلومات الإصدار والمطورين', false, undefined, undefined, handleAboutPress)}
              {renderSettingItem('share-social', 'مشاركة التطبيق', 'شارك مع أصدقائك', false)}
              {renderSettingItem('star', 'تقييم التطبيق', 'قيم تجربتك معنا', false)}
              {renderSettingItem('document-text', 'سياسة الخصوصية', 'كيف نحمي بياناتك', false)}
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.ornamentTop}>
              <View style={styles.ornamentDot} />
              <View style={styles.ornamentLine} />
              <View style={styles.ornamentDot} />
            </View>
            <Text style={styles.footerText}>تطبيق النية</Text>
            <Text style={styles.footerVersion}>الإصدار 1.0.0</Text>
            <Text style={styles.footerCopyright}>© 2025 جميع الحقوق محفوظة</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory.dark },
  container: { flex: 1 },
  header: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 5 },
  headerGradient: { paddingHorizontal: 24, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, position: 'relative' },
  backButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  backButtonInner: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.primary.lighter, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 16 },
  titleContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 12 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: colors.white, textShadowColor: 'rgba(0, 0, 0, 0.3)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  headerSubtitle: { fontSize: 12, color: colors.ivory.light },
  placeholder: { width: 48 },
  headerDecor: { position: 'absolute', bottom: -1, left: 0, right: 0, height: 6, backgroundColor: colors.gold.main, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, opacity: 0.3 },
  scrollView: { flex: 1 },
  profileSection: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 16 },
  profileCard: { borderRadius: 24, padding: 32, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4 },
  avatarContainer: { marginBottom: 16 },
  avatarGradient: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.white, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 },
  profileName: { fontSize: 22, fontWeight: 'bold', color: colors.dark.main, marginBottom: 4 },
  profileEmail: { fontSize: 14, color: colors.dark.light, marginBottom: 16 },
  profileDecor: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  decorDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold.main },
  decorLine: { width: 60, height: 2, backgroundColor: colors.gold.light, marginHorizontal: 12 },
  section: { paddingHorizontal: 24, marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: colors.dark.main, marginBottom: 12, marginRight: 8 },
  sectionCard: { backgroundColor: colors.white, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  settingItem: { backgroundColor: colors.white },
  settingContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  iconContainer: { marginLeft: 16 },
  iconGradient: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  textContainer: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: '600', color: colors.dark.main, marginBottom: 2, textAlign: 'right' },
  settingSubtitle: { fontSize: 12, color: colors.dark.light, textAlign: 'right' },
  divider: { height: 1, backgroundColor: colors.ivory.dark, marginHorizontal: 20 },
  footer: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  ornamentTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  ornamentDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold.main },
  ornamentLine: { width: 80, height: 2, backgroundColor: colors.gold.light, marginHorizontal: 12 },
  footerText: { fontSize: 18, fontWeight: 'bold', color: colors.primary.main, marginBottom: 4 },
  footerVersion: { fontSize: 14, color: colors.dark.light, marginBottom: 8 },
  footerCopyright: { fontSize: 12, color: colors.dark.lighter, textAlign: 'center' },
});

