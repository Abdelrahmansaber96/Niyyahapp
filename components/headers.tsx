import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

export default function Headers() {
  return (
    <LinearGradient
      colors={["#0b1220", "#4d7c0f", "#fbbf24"]}
      start={[0, 0]}
      end={[1, 0]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {(
          <Image source={require('../assets/images/logo.png')} style={{ width: 48, height: 48, borderRadius: 12, marginRight: 12 }} />
        )}
        <View>
          <Text style={{ color: '#fff', fontSize: 20, fontFamily: 'Amiri-Bold' }}></Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontFamily: 'Cairo-Regular' }}>
            نية يومية بسيطة ومؤثرة
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Link href="/favorites" asChild>
          <TouchableOpacity accessibilityLabel="المفضلة">
            <Text style={{ color: '#fff', fontSize: 16 }}>♡</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </LinearGradient>
  );
}

