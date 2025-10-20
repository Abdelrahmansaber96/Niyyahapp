import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';

type Props = {
  title: string;
  excerpt?: string;
  image?: any; // require(...) or { uri: '' }
  onPress?: () => void;
};

export default function NiyyahCard({ title, excerpt, image, onPress }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <ImageBackground source={image || require('../assets/images/logo.png')} style={{ width: '100%', height: 160 }} imageStyle={{ borderRadius: 16 }}>
        <LinearGradient colors={["rgba(11,18,32,0.6)", "rgba(77,124,15,0.12)"]} style={{ flex: 1, borderRadius: 16, padding: 14, justifyContent: 'flex-end' }}>
          <Text style={{ color: '#fff', fontSize: 18, fontFamily: 'Amiri-Bold', textAlign: 'right' }}>{title}</Text>
          {excerpt && (
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontFamily: 'Cairo-Regular', marginTop: 6, textAlign: 'right' }}>{excerpt}</Text>
          )}
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  );
}

