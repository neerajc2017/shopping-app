
import React, { useEffect, useState } from 'react';
import { View, Text, Button } from 'react-native';
import { API } from '../config';
import { useStore } from '../store';

export default function Wishlist() {
  const token = useStore(s => s.token);
  const [wl, setWl] = useState({ products: [] });

  const load = async () => {
    const res = await fetch(API + '/wishlist', { headers:{ Authorization: 'Bearer ' + token } });
    setWl(await res.json() || { products: [] });
  };
  useEffect(() => { load(); }, []);

  return (
    <View style={{ flex:1, padding:16 }}>
      {wl.products?.map(p => (
        <View key={p.id} style={{ borderWidth:1, borderColor:'#eee', padding:10, borderRadius:8, marginBottom:8 }}>
          <Text>{p.title}</Text>
          <Text>₹{(p.price/100).toFixed(2)}</Text>
        </View>
      ))}
    </View>
  );
}
