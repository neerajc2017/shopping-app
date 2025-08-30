import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { API } from '../../src/config';
import { useStore } from '../../src/store';
import { Stack } from 'expo-router';

export default function Addresses() {
  const token = useStore(s => s.token);
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ label:'Home', line1:'', city:'', state:'', pincode:'', phone:'' });

  const load = async () => {
    const res = await fetch(API + '/addresses', { headers:{ Authorization: 'Bearer ' + token } });
    setList(await res.json());
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    const res = await fetch(API + '/addresses', { method:'POST', headers: { 'Content-Type':'application/json', Authorization:'Bearer '+token }, body: JSON.stringify(form) });
    await res.json();
    setForm({ label:'Home', line1:'', city:'', state:'', pincode:'', phone:'' });
    load();
  };

  return (
    <View style={{ flex:1, padding:16 }}>
      <Stack.Screen options={{ title: 'Addresses' }} />
      {['label','line1','city','state','pincode','phone'].map(k => (
        <TextInput key={k} placeholder={k} value={form[k]} onChangeText={(v) => setForm({ ...form, [k]: v })}
          style={{ borderWidth:1, borderColor:'#ddd', padding:10, borderRadius:8, marginBottom:8 }}/>
      ))}
      <Button title="Add Address" onPress={add} />
      <Text style={{ marginVertical:12, fontWeight:'700' }}>Saved</Text>
      {list.map(a => (
        <View key={a.id} style={{ borderWidth:1, borderColor:'#eee', padding:10, borderRadius:8, marginBottom:8 }}>
          <Text>{a.label}: {a.line1}, {a.city} {a.pincode}</Text>
        </View>
      ))}
    </View>
  );
}
