
import React from 'react';
import { View, Text, Button, TextInput, FlatList } from 'react-native';
import { useStore } from '../store';

export default function Cart({ navigation }) {
  const cart = useStore(s => s.cart);
  const setQty = useStore(s => s.setQty);
  const removeFromCart = useStore(s => s.removeFromCart);
  const coupon = useStore(s => s.coupon);
  const setCoupon = useStore(s => s.setCoupon);

  const subtotal = cart.reduce((s, i) => s + (i.price || 0) * i.qty, 0); // price optional (not stored)
  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <FlatList
        data={cart}
        keyExtractor={(i) => String(i.productId)}
        renderItem={({ item }) => (
          <View style={{ borderWidth:1, borderColor:'#eee', padding:10, borderRadius:10, marginBottom:8 }}>
            <Text>Product #{item.productId}</Text>
            <TextInput value={String(item.qty)} onChangeText={(v) => setQty(item.productId, Number(v) || 1)}
              keyboardType="number-pad" style={{ borderWidth:1, borderColor:'#ddd', padding:8, borderRadius:6, width:80, marginVertical:6 }}/>
            <Button title="Remove" onPress={() => removeFromCart(item.productId)} />
          </View>
        )}
      />
      <View style={{ flexDirection:'row', gap:8 }}>
        <TextInput placeholder="Coupon code" onChangeText={(t)=>setCoupon({ code: t })} style={{ flex:1, borderWidth:1, borderColor:'#ddd', padding:10, borderRadius:8 }} />
        <Button title="Apply" onPress={() => navigation.navigate('Checkout')} />
      </View>
      <Button title="Proceed to Checkout" onPress={() => navigation.navigate('Checkout')} />
    </View>
  );
}
