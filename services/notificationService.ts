import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// استيراد الأجزاء المطلوبة فقط من expo-notifications (لتجنب تحميل DevicePushTokenAutoRegistration)
import {
    AndroidImportance,
    AndroidNotificationPriority,
    cancelAllScheduledNotificationsAsync,
    DailyTriggerInput,
    getPermissionsAsync,
    requestPermissionsAsync,
    SchedulableTriggerInputTypes,
    scheduleNotificationAsync,
    setNotificationChannelAsync,
    setNotificationHandler
} from 'expo-notifications';

// تكوين كيفية عرض الإشعارات
setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, // For backward compatibility
    shouldShowBanner: true, // New API
    shouldShowList: true, // New API
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * طلب أذونات الإشعارات من المستخدم
 */
export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await setNotificationChannelAsync('default', {
      name: 'default',
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2F855A',
    });
  }

  const { status: existingStatus } = await getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  // حفظ حالة الموافقة
  await AsyncStorage.setItem('notificationsEnabled', 'true');
  return true;
}

/**
 * جدولة إشعار يومي في وقت محدد
 */
export async function scheduleDailyNotification(hour: number = 6, minute: number = 0) {
  try {
    // إلغاء جميع الإشعارات المجدولة السابقة
    await cancelAllScheduledNotificationsAsync();

    // النيات اليومية المختلفة
    const dailyIntentions = [
      {
        title: '🌸 نيتك اليوم',
        body: 'ابدأ يومك بنية صالحة — اللهم اجعل عملنا خالصًا لوجهك الكريم 🤍',
      },
      {
        title: '🌙 تذكير صباحي',
        body: 'نوّر صباحك بذكر الله — اللهم إني أسألك خير هذا اليوم 🌅',
      },
      {
        title: '📿 نية وذكر',
        body: 'احتسب أجرك في كل عمل — اللهم بارك لنا في يومنا ✨',
      },
      {
        title: '🤲 دعاء الصباح',
        body: 'أصبحنا وأصبح الملك لله — ابدأ يومك بالتوكل على الله 🌸',
      },
      {
        title: '💚 استحضر نيتك',
        body: 'لا تنسَ نيتك في كل خطوة — اللهم ارزقنا الإخلاص في القول والعمل 🌿',
      },
    ];

    // اختيار نية عشوائية
    const randomIntention = dailyIntentions[Math.floor(Math.random() * dailyIntentions.length)];

    // جدولة الإشعار اليومي
    const identifier = await scheduleNotificationAsync({
      content: {
        title: randomIntention.title,
        body: randomIntention.body,
        sound: true,
        priority: AndroidNotificationPriority.HIGH,
        data: { type: 'daily_intention' },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        hour: hour,
        minute: minute,
        repeats: true,
      } as DailyTriggerInput,
    });

    // حفظ معرف الإشعار ووقته
    await AsyncStorage.setItem('dailyNotificationId', identifier);
    await AsyncStorage.setItem('notificationTime', JSON.stringify({ hour, minute }));

    return identifier;
  } catch (error) {
    console.error('خطأ في جدولة الإشعار:', error);
    return null;
  }
}

/**
 * إرسال إشعار فوري
 */
export async function sendInstantNotification(title: string, body: string) {
  try {
    await scheduleNotificationAsync({
      content: {
        title: title,
        body: body,
        sound: true,
        priority: AndroidNotificationPriority.HIGH,
        data: { type: 'instant' },
      },
      trigger: null, // إرسال فوري
    });
  } catch (error) {
    console.error('خطأ في إرسال الإشعار الفوري:', error);
  }
}

/**
 * إلغاء جميع الإشعارات المجدولة
 */
export async function cancelAllNotifications() {
  try {
    await cancelAllScheduledNotificationsAsync();
    await AsyncStorage.setItem('notificationsEnabled', 'false');
    await AsyncStorage.removeItem('dailyNotificationId');
  } catch (error) {
    console.error('خطأ في إلغاء الإشعارات:', error);
  }
}

/**
 * الحصول على حالة الإشعارات
 */
export async function getNotificationStatus() {
  try {
    const enabled = await AsyncStorage.getItem('notificationsEnabled');
    const timeStr = await AsyncStorage.getItem('notificationTime');
    const time = timeStr ? JSON.parse(timeStr) : { hour: 6, minute: 0 };
    
    return {
      enabled: enabled === 'true',
      time: time,
    };
  } catch (error) {
    return {
      enabled: false,
      time: { hour: 6, minute: 0 },
    };
  }
}

/**
 * التحقق من عرض رسالة الترحيب
 */
export async function shouldShowWelcomeAlert() {
  try {
    const shown = await AsyncStorage.getItem('welcomeAlertShown');
    return shown !== 'true';
  } catch (error) {
    return true;
  }
}

/**
 * حفظ أن رسالة الترحيب تم عرضها
 */
export async function markWelcomeAlertAsShown() {
  try {
    await AsyncStorage.setItem('welcomeAlertShown', 'true');
  } catch (error) {
    console.error('خطأ في حفظ حالة الترحيب:', error);
  }
}

/**
 * إرسال إشعار تجريبي
 */
export async function sendTestNotification() {
  const testMessages = [
    {
      title: '🌸 اختبار الإشعار',
      body: 'جميل! الإشعارات تعمل بنجاح 💚',
    },
    {
      title: '✅ نجح الاختبار',
      body: 'ستصلك تذكيرات يومية بنوايا جميلة 🌙',
    },
    {
      title: '🎉 تم التفعيل',
      body: 'الآن يمكنك استقبال التذكيرات الإيمانية يوميًا 📿',
    },
  ];

  const randomMessage = testMessages[Math.floor(Math.random() * testMessages.length)];
  await sendInstantNotification(randomMessage.title, randomMessage.body);
}
