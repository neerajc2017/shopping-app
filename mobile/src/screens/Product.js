
import React, { useEffect, useState } from 'react';
import { View, Text, Button } from 'react-native';
import { API } from '../config';
import { useStore } from '../store';

export default function Product({ route, navigation }) {
  const { id } = route.params || {};
  const [p, setP] = useState(null);
  const addToCart = useStore(s => s.addToCart);

  useEffect(() => {
    (async () => {
      const res = await fetch(API + '/products/' + id);
      setP(await res.json());
    })();
  }, [id]);

  if (!p) return <View style={{ padding:16 }}><Text>Loading...</Text></View>;

  return (
    <View style={{ flex:1, padding:16, gap:12 }}>
      <Text style={{ fontSize:20, fontWeight:'700' }}>{p.title}</Text>
      <Text>₹{(p.price/100).toFixed(2)}</Text>
      <Text>{p.description}</Text>
      <Button title="Add to Cart" onPress={() => addToCart({ productId: p.id, qty: 1 })} />
      <Button title="Go to Cart" onPress={() => navigation.navigate('Cart')} />
    </View>
  );
}
