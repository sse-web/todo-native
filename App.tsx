import React from 'react';
import { Appearance } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/context/ThemeContext';
import { AuthProvider } from './src/context/AuthContext';
import { AppDataProvider } from './src/context/AppDataContext';
import { AppNavigator } from './src/navigation/AppNavigator';

const INITIAL_BG = Appearance.getColorScheme() === 'dark' ? '#0F172A' : '#F4F6FB';

export default function App() {
  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: INITIAL_BG }}>
      <ThemeProvider>
        <AuthProvider>
          <AppDataProvider>
            <AppNavigator />
          </AppDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
