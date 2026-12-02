import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors, fonts } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import TodoListScreen from '../screens/TodoListScreen';
import AddEditTaskScreen from '../screens/AddEditTaskScreen';
import TaskDetailsScreen from '../screens/TaskDetailsScreen';
import WeeklyScheduleScreen from '../screens/WeeklyScheduleScreen';
import AddStudySessionScreen from '../screens/AddStudySessionScreen';
import SessionDetailsScreen from '../screens/SessionDetailsScreen';
import PomodoroTimerScreen from '../screens/PomodoroTimerScreen';
import SubjectsListScreen from '../screens/SubjectsListScreen';
import SubjectDetailsScreen from '../screens/SubjectDetailsScreen';
import HomeDashboardScreen from '../screens/HomeDashboardScreen';
import ProgressTrackingScreen from '../screens/ProgressTrackingScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import StudyVideosScreen from '../screens/StudyVideosScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: ['home', 'home-outline'],
  TodoList: ['checkmark-circle', 'checkmark-circle-outline'],
  WeeklySchedule: ['calendar', 'calendar-outline'],
  SubjectsList: ['book', 'book-outline'],
  ProgressTracking: ['stats-chart', 'stats-chart-outline'],
};

const headerOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTintColor: colors.primary,
  headerTitleStyle: { fontFamily: fonts.heading, fontWeight: '700', fontSize: 20, color: colors.text },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },
        tabBarIcon: ({ color, size, focused }) => {
          const [on, off] = TAB_ICONS[route.name];
          return <Ionicons name={focused ? on : off} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeDashboardScreen}
        options={{ headerShown: false, title: 'Home' }}
      />
      <Tab.Screen name="TodoList" component={TodoListScreen} options={{ title: 'Tasks' }} />
      <Tab.Screen
        name="WeeklySchedule"
        component={WeeklyScheduleScreen}
        options={{ title: 'Schedule' }}
      />
      <Tab.Screen
        name="SubjectsList"
        component={SubjectsListScreen}
        options={{ title: 'Subjects' }}
      />
      <Tab.Screen
        name="ProgressTracking"
        component={ProgressTrackingScreen}
        options={{ title: 'Progress' }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={headerOptions}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="AddEditTask" component={AddEditTaskScreen} options={{ title: 'Task' }} />
            <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} options={{ title: 'Task Details' }} />
            <Stack.Screen name="AddStudySession" component={AddStudySessionScreen} options={{ title: 'Study Session' }} />
            <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} options={{ title: 'Session Details' }} />
            <Stack.Screen name="SubjectDetails" component={SubjectDetailsScreen} options={{ title: 'Subject' }} />
            <Stack.Screen name="StudyVideos" component={StudyVideosScreen} options={{ title: 'Study Videos' }} />
            <Stack.Screen name="PomodoroTimer" component={PomodoroTimerScreen} options={{ title: 'Focus Timer' }} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Reminders' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}