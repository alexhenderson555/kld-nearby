import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';

import ChatScreen from './screens/ChatScreen';
import EventsScreen from './screens/EventsScreen';
import { COLORS } from './constants/theme';

const Tab = createBottomTabNavigator();

const KldDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.background,
    card: COLORS.background,
    text: COLORS.text,
    border: COLORS.border,
    primary: COLORS.primary,
  },
};

export default function App() {
  return (
    <NavigationContainer theme={KldDarkTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: {
            backgroundColor: COLORS.background,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.border,
            shadowColor: 'transparent',
          },
          headerTitleStyle: {
            color: COLORS.text,
            fontWeight: '700',
            fontSize: 17,
            letterSpacing: -0.3,
          },
          tabBarStyle: {
            backgroundColor: COLORS.background,
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
            height: 60,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 16, fontWeight: '700' }}>
              {route.name === 'Chat' ? '●' : '◆'}
            </Text>
          ),
        })}
      >
        <Tab.Screen name="Chat" component={ChatScreen} options={{ title: 'Kaliningrad Chat' }} />
        <Tab.Screen name="Events" component={EventsScreen} options={{ title: 'City Events' }} />
      </Tab.Navigator>
      <StatusBar style="light" />
    </NavigationContainer>
  );
}
