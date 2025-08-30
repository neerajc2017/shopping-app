import { Slot, Stack } from 'expo-router';
import { useEffect } from 'react';
import { useStore } from '../src/store';

export default function Layout() {
  const token = useStore(s => s.token);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#f4511e',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    />
  );
}
}
