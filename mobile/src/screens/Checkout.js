
import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert, Picker } from 'react-native';
import { API } from '../config';
import { useStore } from '../store';

export default function Checkout({ navigation }) {
  const token = useStore(s => s.token);
  const cart = useStore(s => s.cart);
  const clearCart = useStore(s => s.clearCart);
  const coupon = useStore(s => s.coupon);
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState(null);
  const [paymentMode, setPaymentMode] = useState('COD');

  useEffect(() => {
    (async () => {
      const res = await fetch(API + '/addresses', { headers: { Authorization: 'Bearer ' + token } });
      const data = await res.json();
      setAddresses(data);
      if (data[0]) setAddressId(data[0].id);
    })();
  }, []);

  const placeOrder = async () => {
    // fetch details for price (simplified: server recomputes final amount)
    const items = cart.map(i => ({ productId: i.productId, qty: i.qty }));
    const res = await fetch(API + '/orders', {
      method: 'POST',
      headers: { 'Content-Type':'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ items, addressId, paymentMode, couponCode: coupon?.code || null })
    });
    const data = await res.json();
    if (data.id) {
      clearCart();
      Alert.alert('Success', 'Order placed #' + data.id);
      navigation.replace('Orders');
    } else {
      Alert.alert('Error', data.error || 'Failed');
    }
  };

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontWeight:'700' }}>Select Address</Text>
      {addresses.map(a => (
        <View key={a.id} style={{ borderWidth:1, borderColor:'#eee', padding:8, borderRadius:8, marginBottom:8 }}>
          <Text onPress={() => setAddressId(a.id)}>
            {addressId === a.id ? '✅ ' : ''}{a.label}: {a.line1}, {a.city} {a.pincode}
          </Text>
        </View>
      ))}
      <Text style={{ fontWeight:'700' }}>Payment</Text>
      <View style={{ flexDirection:'row', gap:8 }}>
        {['COD','UPI','CARD'].map(m => (
          <Text key={m} onPress={()=>setPaymentMode(m)} style={{ padding:8, borderWidth:1, borderColor: paymentMode===m?'#111':'#ccc', borderRadius:8 }}>{m}</Text>
        ))}
      </View>
      <Button title="Place Order" onPress={placeOrder} />
    </View>
  );
}
