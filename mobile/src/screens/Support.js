
import React from 'react';
import { View, Text, Linking, Button } from 'react-native';

export default function Support() {
  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontSize:18, fontWeight:'700' }}>Help & Support</Text>
      <Button title="FAQ (placeholder)" onPress={() => {}} />
      <Button title="Email us" onPress={() => Linking.openURL('mailto:support@example.com') } />
      <Button title="WhatsApp chat" onPress={() => Linking.openURL('https://wa.me/919999999999') } />
      <Text>Returns & refunds are supported from the Orders page.</Text>
    </View>
  );
}
