import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { COLORS, RADII } from './src/theme';
import FloatingTabBar from './src/components/FloatingTabBar';
import ExploreScreen from './src/screens/ExploreScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import PostsScreen from './src/screens/PostsScreen';
import BusinessScreen from './src/screens/BusinessScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  const isErr = toast.tone === 'error';
  return (
    <View pointerEvents="none" style={[styles.toast, isErr && styles.toastErr]}>
      <Text style={styles.toastText}>{toast.message}</Text>
    </View>
  );
}

function RootShell() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" backgroundColor={COLORS.cream} />
      <NavigationContainer>
        <Tab.Navigator
          tabBar={(props) => <FloatingTabBar {...props} />}
          screenOptions={{ headerShown: false }}
        >
          <Tab.Screen name="Explore" component={ExploreScreen} options={{ tabBarLabel: 'Explore' }} />
          <Tab.Screen name="Activity" component={ActivityScreen} options={{ tabBarLabel: 'Activity' }} />
          <Tab.Screen name="Posts" component={PostsScreen} options={{ tabBarLabel: 'My Posts' }} />
          <Tab.Screen name="Business" component={BusinessScreen} options={{ tabBarLabel: 'Business' }} />
          <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
        </Tab.Navigator>
      </NavigationContainer>
      <ToastBanner />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  toast: {
    position: 'absolute',
    top: 58,
    left: 16,
    right: 16,
    backgroundColor: COLORS.brandDark,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  toastErr: {
    backgroundColor: '#9f1239',
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
