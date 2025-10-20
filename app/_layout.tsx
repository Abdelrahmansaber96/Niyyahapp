import { Amiri_400Regular, Amiri_700Bold, useFonts } from '@expo-google-fonts/amiri';
import { Cairo_400Regular, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { I18nManager, Platform } from "react-native";


if (!I18nManager.isRTL && Platform.OS !== 'web') {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Amiri-Regular': Amiri_400Regular,
    'Amiri-Bold': Amiri_700Bold,
    'Cairo-Regular': Cairo_400Regular,
    'Cairo-Bold': Cairo_700Bold,
  });

  useEffect(() => {
    const prepare = async () => {
      try {

        if (fontsLoaded || fontError) {
 
          await new Promise(resolve => setTimeout(resolve, 500));
          await SplashScreen.hideAsync();
        }
      } catch (error) {
        console.warn('Error hiding splash screen:', error);

        SplashScreen.hideAsync();
      }
    };
    prepare();
  }, [fontsLoaded, fontError]);


  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="categories" />
      <Stack.Screen name="favorites" />
      <Stack.Screen name="diary" />
      <Stack.Screen name="niyyah/[id]" />
      <Stack.Screen name="custom-niyyah/[id]" />
      <Stack.Screen name="setting" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="add-niyyah" />
    </Stack>
  );
}

