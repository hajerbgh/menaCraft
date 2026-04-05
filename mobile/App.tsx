import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import AnalyzeScreen from './src/screens/AnalyzeScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import OverlayScreen from './src/screens/OverlayScreen';
import HistoryScreen from './src/screens/HistoryScreen';

const Colors = {
  bg: '#0A0D14', bg2: '#111520', accent: '#00E5A0',
  fake: '#FF4D6A', text: '#F0F2F8', text3: '#545C72',
  border: 'rgba(255,255,255,0.07)', accentDim: 'rgba(0,229,160,0.12)',
};

const Tab = createBottomTabNavigator();
const ICONS: Record<string, string> = {
  Analyser: '◎', Stats: '▦', Overlay: '⬡', Historique: '☷',
};

function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom + 4 }]}>
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
        const icon = ICONS[route.name] ?? '◉';
        return (
          <TouchableOpacity
            key={route.key}
            style={[styles.tab, isFocused && styles.tabActive]}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
            }}
          >
            <Text style={[styles.tabIcon, { color: isFocused ? Colors.accent : Colors.text3 }]}>{icon}</Text>
            <Text style={[styles.tabLabel, { color: isFocused ? Colors.accent : Colors.text3 }]}>{route.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={Colors.bg} />
        <NavigationContainer theme={{ ...DefaultTheme, dark: true, colors: { ...DefaultTheme.colors, primary: Colors.accent, background: Colors.bg, card: Colors.bg2, text: Colors.text, border: Colors.border, notification: Colors.fake } }}>
          <Tab.Navigator tabBar={props => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
            <Tab.Screen name="Analyser" component={AnalyzeScreen} />
            <Tab.Screen name="Stats" component={DashboardScreen} />
            <Tab.Screen name="Overlay" component={OverlayScreen} />
            <Tab.Screen name="Historique" component={HistoryScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  tabBar: { backgroundColor: '#111520', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)', flexDirection: 'row', paddingTop: 6, paddingHorizontal: 8 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10 },
  tabActive: { backgroundColor: 'rgba(0,229,160,0.12)' },
  tabIcon: { fontSize: 18, marginBottom: 2 },
  tabLabel: { fontSize: 10, fontWeight: '600' },
});