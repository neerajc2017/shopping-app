
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import Product from './src/screens/Product';
import Cart from './src/screens/Cart';
import Checkout from './src/screens/Checkout';
import Orders from './src/screens/Orders';
import Wishlist from './src/screens/Wishlist';
import Addresses from './src/screens/Addresses';
import Support from './src/screens/Support';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Product" component={Product} />
        <Stack.Screen name="Cart" component={Cart} />
        <Stack.Screen name="Checkout" component={Checkout} />
        <Stack.Screen name="Orders" component={Orders} />
        <Stack.Screen name="Wishlist" component={Wishlist} />
        <Stack.Screen name="Addresses" component={Addresses} />
        <Stack.Screen name="Support" component={Support} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
