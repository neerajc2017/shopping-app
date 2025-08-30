
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity } from 'react-native';
import { API } from '../config';
import { useStore } from '../store';

export default function Home({ navigation }) {
  const token = useStore(s => s.token);
  const [q, setQ] = useState('');
  const [products, setProducts] = useState([]);

  const load = async () => {
    const url = API + '/products' + (q ? ('?q=' + encodeURIComponent(q)) : '');
    const res = await fetch(url);
    const data = await res.json();
    setProducts(data);
  };
  useEffect(() => { load(); }, []);

  return (
    <View style={{ flex:1, padding:12 }}>
      <View style={{ flexDirection:'row', gap:8 }}>
        <TextInput placeholder="Search products" value={q} onChangeText={setQ}
          style={{ flex:1, borderWidth:1, borderColor:'#ddd', padding:10, borderRadius:8 }} />
        <TouchableOpacity onPress={load} style={{ backgroundColor:'#111', padding:12, borderRadius:8 }}>
          <Text style={{ color:'#fff' }}>Search</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('Cart')}><Text style={{ marginVertical:8 }}>🛒 Go to Cart</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Wishlist')}><Text style={{ marginBottom:8 }}>❤️ Wishlist</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Orders')}><Text style={{ marginBottom:8 }}>📦 Orders</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Addresses')}><Text style={{ marginBottom:8 }}>🏠 Addresses</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Support')}><Text style={{ marginBottom:8 }}>🗨️ Support</Text></TouchableOpacity>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('Product', { id: item.id })}
            style={{ padding:12, borderWidth:1, borderColor:'#eee', borderRadius:10, marginBottom:8 }}>
            <Text style={{ fontSize:16, fontWeight:'600' }}>{item.title}</Text>
            <Text numberOfLines={2} style={{ color:'#666' }}>{item.description}</Text>
            <Text>₹{(item.price/100).toFixed(2)}</Text>
            <Text>⭐ {item.rating?.toFixed(1) || '4.2'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
