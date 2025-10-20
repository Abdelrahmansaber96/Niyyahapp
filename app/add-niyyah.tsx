import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    I18nManager,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useNiyyahStore } from '../stores/niyyahStore';

I18nManager.forceRTL(true);

const colors = {
  primary: { main: '#2F855A', light: '#059669', lighter: '#BBF7D0', lightest: '#F0FDF4', dark: '#166534' },
  gold: { main: '#D4AF37', light: '#FDE68A', lighter: '#FEF3C7', dark: '#CA8A04' },
  ivory: { main: '#FFFEF0', light: '#FEFDFB', dark: '#F7EED3' },
  white: '#FFFFFF',
  dark: { main: '#1F2937', light: '#4B5563', lighter: '#9CA3AF' },
};

export default function AddNiyyahScreen() {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [time, setTime] = useState('');
  const [hadith, setHadith] = useState('');
  
  const { addCustomNiyyah } = useNiyyahStore();

  const handleSave = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('تنبيه', 'الرجاء إدخال عنوان النية');
      return;
    }
    if (!text.trim()) {
      Alert.alert('تنبيه', 'الرجاء إدخال نص النية');
      return;
    }

    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      await addCustomNiyyah({
        title: title.trim(),
        text: text.trim(),
        time: time.trim() || 'متى شئت',
        hadith: hadith.trim() || undefined,
      });

      Alert.alert(
        '✅ تم الحفظ',
        'تمت إضافة النية بنجاح!\nيمكنك العثور عليها في صفحة المفضلة',
        [
          {
            text: 'رائع',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء حفظ النية');
      console.error('Error saving niyyah:', error);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.ivory.dark, colors.ivory.light, colors.white]} style={styles.gradient}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-forward" size={24} color={colors.primary.main} />
              </TouchableOpacity>
              <View style={styles.headerCenter}>
                <Text style={styles.headerTitle}>إضافة نية جديدة ✨</Text>
                <Text style={styles.headerSubtitle}>أضف نيتك الخاصة</Text>
              </View>
              <View style={styles.placeholder} />
            </View>

            {/* Form */}
            <View style={styles.formContainer}>
              {/* Title Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Ionicons name="star" size={18} color={colors.gold.main} />
                  <Text style={styles.label}>عنوان النية *</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: نية صلاة الفجر"
                  placeholderTextColor={colors.dark.lighter}
                  value={title}
                  onChangeText={setTitle}
                  textAlign="right"
                />
              </View>

              {/* Text Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Ionicons name="document-text" size={18} color={colors.primary.main} />
                  <Text style={styles.label}>نص النية *</Text>
                </View>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="اللهم إني أريد أن..."
                  placeholderTextColor={colors.dark.lighter}
                  value={text}
                  onChangeText={setText}
                  multiline
                  numberOfLines={5}
                  textAlign="right"
                  textAlignVertical="top"
                />
              </View>

              {/* Time Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Ionicons name="time" size={18} color={colors.gold.main} />
                  <Text style={styles.label}>وقت النية (اختياري)</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="مثال: قبل الصلاة"
                  placeholderTextColor={colors.dark.lighter}
                  value={time}
                  onChangeText={setTime}
                  textAlign="right"
                />
              </View>

              {/* Hadith Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Ionicons name="book" size={18} color={colors.primary.main} />
                  <Text style={styles.label}>حديث أو دليل (اختياري)</Text>
                </View>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="أضف حديثاً أو آية متعلقة بالنية"
                  placeholderTextColor={colors.dark.lighter}
                  value={hadith}
                  onChangeText={setHadith}
                  multiline
                  numberOfLines={3}
                  textAlign="right"
                  textAlignVertical="top"
                />
              </View>

              {/* Info Card */}
              <View style={styles.infoCard}>
                <Ionicons name="information-circle" size={20} color={colors.primary.main} />
                <Text style={styles.infoText}>
                  النية المخصصة ستظهر في صفحة المفضلة وستكون محفوظة على جهازك
                </Text>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSave}
                style={styles.saveButton}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[colors.primary.main, colors.primary.light]}
                  style={styles.saveButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="checkmark-circle" size={24} color={colors.white} />
                  <Text style={styles.saveButtonText}>حفظ النية</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.bottomSpace} />
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ivory.main,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.dark.main,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary.main,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.dark.light,
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark.main,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.dark.main,
    borderWidth: 1,
    borderColor: colors.primary.lightest,
    shadowColor: colors.dark.main,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 16,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary.lightest,
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.primary.lighter,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.primary.dark,
    lineHeight: 20,
    textAlign: 'right',
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  bottomSpace: {
    height: 40,
  },
});
