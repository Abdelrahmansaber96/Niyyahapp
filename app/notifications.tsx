import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, I18nManager, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import {
    cancelAllNotifications,
    getNotificationStatus,
    registerForPushNotificationsAsync,
    scheduleDailyNotification,
    sendTestNotification,
} from '../services/notificationService';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  burgundy: { main: '#8B1538', light: '#DC143C' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function NotificationSettings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const status = await getNotificationStatus();
    setNotificationsEnabled(status.enabled);
    
    const date = new Date();
    date.setHours(status.time.hour);
    date.setMinutes(status.time.minute);
    setSelectedTime(date);
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await registerForPushNotificationsAsync();
      if (granted) {
        const hour = selectedTime.getHours();
        const minute = selectedTime.getMinutes();
        await scheduleDailyNotification(hour, minute);
        setNotificationsEnabled(true);
        Alert.alert(
          '✅ تم التفعيل',
          `سيتم إرسال تذكير يومي الساعة ${formatTime(hour, minute)}`,
          [{ text: 'رائع' }]
        );
      } else {
        Alert.alert(
          '⚠️ تنبيه',
          'يرجى السماح بالإشعارات من إعدادات الجهاز',
          [{ text: 'حسناً' }]
        );
      }
    } else {
      await cancelAllNotifications();
      setNotificationsEnabled(false);
      Alert.alert('تم إيقاف الإشعارات', 'لن تتلقى تذكيرات يومية', [{ text: 'حسناً' }]);
    }
  };

  const handleTimeChange = async (event: any, date?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    
    if (date) {
      setSelectedTime(date);
      
      if (notificationsEnabled) {
        const hour = date.getHours();
        const minute = date.getMinutes();
        await scheduleDailyNotification(hour, minute);
        Alert.alert(
          '⏰ تم تحديث الوقت',
          `سيتم إرسال التذكير يوميًا الساعة ${formatTime(hour, minute)}`,
          [{ text: 'رائع' }]
        );
      }
    }
  };

  const handleTestNotification = async () => {
    await sendTestNotification();
    Alert.alert(
      '🔔 تم الإرسال',
      'تحقق من شريط الإشعارات',
      [{ text: 'حسناً' }]
    );
  };

  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'مساءً' : 'صباحًا';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const displayMinute = minute.toString().padStart(2, '0');
    return `${displayHour}:${displayMinute} ${period}`;
  };

  return (
    <View style={styles.safeArea}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/')} style={styles.backButton}>
            <Ionicons name="arrow-forward" size={24} color={colors.primary.main} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>إعدادات الإشعارات 🔔</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <LinearGradient colors={[colors.primary.lightest, colors.white]} style={styles.welcomeCard}>
            <View style={styles.iconContainer}>
              <LinearGradient colors={[colors.primary.main, colors.primary.light]} style={styles.iconGradient}>
                <Ionicons name="notifications" size={48} color={colors.white} />
              </LinearGradient>
            </View>
            <Text style={styles.welcomeTitle}>تذكيرات إيمانية يومية 🌙</Text>
            <Text style={styles.welcomeText}>
              احصل على نية وذكر جميل كل صباح لتبدأ يومك بإخلاص وبركة
            </Text>
          </LinearGradient>

          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>🔔 تفعيل الإشعارات اليومية</Text>
                <Text style={styles.settingSubtitle}>استقبل تذكير بنية صباحية كل يوم</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: colors.dark.lighter, true: colors.gold.light }}
                thumbColor={notificationsEnabled ? colors.gold.main : colors.white}
                ios_backgroundColor={colors.dark.lighter}
              />
            </View>
          </View>

          {notificationsEnabled && (
            <>
              <View style={styles.settingsCard}>
                <TouchableOpacity
                  style={styles.settingRow}
                  onPress={() => setShowTimePicker(true)}
                >
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>⏰ وقت الإشعار اليومي</Text>
                    <Text style={styles.settingSubtitle}>
                      حالياً: {formatTime(selectedTime.getHours(), selectedTime.getMinutes())}
                    </Text>
                  </View>
                  <Ionicons name="chevron-back" size={24} color={colors.primary.main} />
                </TouchableOpacity>
              </View>

              {(showTimePicker || Platform.OS === 'ios') && (
                <View style={styles.timePickerCard}>
                  <Text style={styles.timePickerTitle}>اختر الوقت المناسب:</Text>
                  <DateTimePicker
                    value={selectedTime}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleTimeChange}
                    textColor={colors.primary.main}
                    locale="ar-SA"
                  />
                </View>
              )}

              <TouchableOpacity onPress={handleTestNotification} style={styles.testButton}>
                <LinearGradient colors={[colors.gold.main, colors.gold.light]} style={styles.testButtonGradient}>
                  <Ionicons name="send" size={24} color={colors.white} />
                  <Text style={styles.testButtonText}>جرّب الإشعار الآن</Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}

          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>💡 نصائح</Text>
            <View style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.primary.main} />
              <Text style={styles.tipText}>اختر وقتًا تستيقظ فيه يوميًا</Text>
            </View>
            <View style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.primary.main} />
              <Text style={styles.tipText}>تأكد من تفعيل الصوت للإشعارات</Text>
            </View>
            <View style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.primary.main} />
              <Text style={styles.tipText}>يمكنك تغيير الوقت في أي لحظة</Text>
            </View>
          </View>

          <View style={styles.bottomSpace} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.ivory.dark },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.ivory.dark,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary.lightest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: colors.primary.dark, flex: 1, textAlign: 'center' },
  placeholder: { width: 40 },
  scrollView: { flex: 1 },
  welcomeCard: {
    margin: 20,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: { marginBottom: 20 },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 12, textAlign: 'center' },
  welcomeText: { fontSize: 16, color: colors.dark.light, textAlign: 'center', lineHeight: 26 },
  settingsCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingInfo: { flex: 1, marginLeft: 16 },
  settingTitle: { fontSize: 16, fontWeight: 'bold', color: colors.dark.main, marginBottom: 4, textAlign: 'right' },
  settingSubtitle: { fontSize: 14, color: colors.dark.light, textAlign: 'right' },
  timePickerCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  timePickerTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary.dark, marginBottom: 16, textAlign: 'center' },
  testButton: { marginHorizontal: 20, marginBottom: 16 },
  testButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  testButtonText: { fontSize: 18, fontWeight: 'bold', color: colors.white },
  tipsCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: colors.gold.lighter,
    borderRadius: 20,
    padding: 20,
  },
  tipsTitle: { fontSize: 18, fontWeight: 'bold', color: colors.gold.dark, marginBottom: 16, textAlign: 'right' },
  tipRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  tipText: { fontSize: 14, color: colors.dark.main, flex: 1, textAlign: 'right' },
  bottomSpace: { height: 40 },
});
