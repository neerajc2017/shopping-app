
import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import { API } from '../config';
import { useStore } from '../store';

export default function Orders() {
  const token = useStore(s => s.token);
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const res = await fetch(API + '/orders', { headers:{ Authorization: 'Bearer ' + token } });
    setOrders(await res.json());
  };
  useEffect(() => { load(); }, []);

  const requestReturn = async (id) => {
    const res = await fetch(API + '/orders/' + id + '/return', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ reason: 'Did not like' }) });
    const data = await res.json();
    if (data.id) { Alert.alert('Requested', 'Return requested'); load(); } else { Alert.alert('Error', data.error || 'Failed'); }
  };

  return (
    <View style={{ flex:1, padding:16 }}>
      {orders.map(o => (
        <View key={o.id} style={{ borderWidth:1, borderColor:'#eee', padding:10, borderRadius:8, marginBottom:8 }}>
          <Text>Order #{o.id} – ₹{(o.amount/100).toFixed(2)} – {o.status}</Text>
          <Text>{o.tracking}</Text>
          {o.status === 'DELIVERED' && <Button title="Request Return" onPress={() => requestReturn(o.id)} />}
        </View>
      ))}
    </View>
  );
}
