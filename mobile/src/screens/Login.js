
import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import Constants from 'expo-constants';
import { API } from '../config';
import { useStore } from '../store';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('demo@example.com');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const setToken = useStore(s => s.setToken);
  const setUser = useStore(s => s.setUser);

  const requestOtp = async () => {
    const res = await fetch(API + '/auth/request-otp', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email })});
    const data = await res.json();
    setSent(true);
    Alert.alert('OTP Sent', 'Use 123456 for demo');
  };

  const verifyOtp = async () => {
    const res = await fetch(API + '/auth/verify-otp', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, otp })});
    const data = await res.json();
    if (data.token) {
      setToken(data.token);
      setUser(data.user);
      navigation.replace('Home');
    } else {
      Alert.alert('Error', data.error || 'Failed');
    }
  };

  return (
    <View style={{ flex:1, padding:16, justifyContent:'center', gap:12 }}>
      <Text style={{ fontSize:24, fontWeight:'700' }}>Welcome</Text>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={{ borderWidth:1, borderColor:'#ddd', padding:12, borderRadius:8 }} />
      {sent && (
        <TextInput placeholder="Enter OTP (123456)" value={otp} onChangeText={setOtp} style={{ borderWidth:1, borderColor:'#ddd', padding:12, borderRadius:8 }} keyboardType="number-pad"/>
      )}
      {!sent ? <Button title="Request OTP" onPress={requestOtp} /> : <Button title="Verify & Continue" onPress={verifyOtp} />}
      <Text style={{ color:'#666', marginTop:12 }}>API: {API}</Text>
    </View>
  );
}
