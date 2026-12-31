import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../components/BottomNav';
import { Toast } from '../components/Toast';
import { QuickAddModal } from '../components/QuickAddModal';
import { TaskModal } from '../components/TaskModal';
import { EventModal } from '../components/EventModal';
import { GoalModal } from '../components/GoalModal';
import { SettingsModal } from '../components/SettingsModal';
import { NotificationsModal } from '../components/NotificationsModal';
import { UpdateModal } from '../components/UpdateModal';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { TasksScreen } from '../screens/TasksScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { GoalsScreen } from '../screens/GoalsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { QuickNoteScreen } from '../screens/QuickNoteScreen';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { toISODate } from '../utils/helpers';
import { checkForSSEStoreUpdate, type SSEStoreUpdateResult } from '../services/updater';
import type { CalendarEvent, GoalItem, ScreenName, TaskItem } from '../types';

export const AppNavigator: React.FC = () => {
  const { isDark, theme, isThemeReady } = useTheme();
  const { isLoading, isAuthenticated, signIn, signOut } = useAuth();
  const {
    categories,
    notifications,
    settings,
    toastMessage,
    showToast,
    addTask,
    updateTask,
    deleteTask,
    addEvent,
    updateEvent,
    deleteEvent,
    addGoal,
    updateGoal,
    stepGoal,
    deleteGoal,
    addCategory,
    deleteCategory,
    markAllNotificationsRead,
    updateSettings,
  } = useAppData();

  // Default to 'home' so signed-in users never see a 1-frame flash of Onboarding on launch
  const [screen, setScreen] = useState<ScreenName>('home');
  const [taskInitialFilter, setTaskInitialFilter] = useState<string>('All');
  const [selectedDate, setSelectedDate] = useState<string>(() => toISODate(new Date()));

  // Modal state
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [autoUpdateResult, setAutoUpdateResult] = useState<SSEStoreUpdateResult | null>(null);
  const didAutoCheckUpdateRef = useRef(false);

  // Automatic silent update check against live SSE Stores once on app startup
  useEffect(() => {
    if (!isThemeReady || isLoading || !isAuthenticated || didAutoCheckUpdateRef.current) return;
    didAutoCheckUpdateRef.current = true;

    let cancelled = false;
    void (async () => {
      try {
        const res = await checkForSSEStoreUpdate();
        if (!cancelled && res.updateAvailable && res.latest?.apk?.url) {
          setAutoUpdateResult(res);
          setUpdateModalOpen(true);
        }
      } catch {
        // Silent fail on offline startup; user can always check manually in Profile -> App Updates
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isThemeReady, isLoading, isAuthenticated]);

  const navigate = (next: ScreenName, filter?: string) => {
    if (filter) setTaskInitialFilter(filter);
    setScreen(next);
  };

  const openNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };
  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };
  const openNewEvent = () => {
    setEditingEvent(null);
    setEventModalOpen(true);
  };
  const openEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setEventModalOpen(true);
  };
  const openNewGoal = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };
  const openEditGoal = (goal: GoalItem) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const handleContinueWithSSE = async () => {
    await signIn();
    showToast('Signed in with SSE Accounts');
    navigate('home');
  };

  const handleLogout = async () => {
    await signOut();
    showToast('Signed out');
    setScreen('home');
  };

  // Android back button returns to Home instead of closing the app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!isAuthenticated || screen === 'home') return false;
      setScreen('home');
      return true;
    });
    return () => sub.remove();
  }, [screen, isAuthenticated]);

  // Wait for both persisted theme & auth session before painting UI (eliminates startup blink)
  if (!isThemeReady || isLoading) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={theme.brand} />
      </View>
    );
  }

  const activeScreen: ScreenName = isAuthenticated ? (screen === 'onboarding' ? 'home' : screen) : 'onboarding';
  const showBottomNav = isAuthenticated && activeScreen !== 'onboarding' && activeScreen !== 'notes';

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar style={activeScreen === 'profile' || isDark ? 'light' : 'dark'} />

      <View style={styles.content}>
        {activeScreen === 'onboarding' && (
          <OnboardingScreen onContinueWithSSE={handleContinueWithSSE} />
        )}
        {activeScreen === 'home' && (
          <HomeScreen
            onNavigate={navigate}
            onAddTask={openNewTask}
            onEditTask={openEditTask}
            onOpenNotifications={() => setNotifModalOpen(true)}
          />
        )}
        {activeScreen === 'analytics' && (
          <AnalyticsScreen onBack={() => navigate('home')} />
        )}
        {activeScreen === 'tasks' && (
          <TasksScreen
            key={taskInitialFilter}
            initialFilter={taskInitialFilter}
            onAddTask={openNewTask}
            onEditTask={openEditTask}
          />
        )}
        {activeScreen === 'calendar' && (
          <CalendarScreen
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onAddEvent={openNewEvent}
            onEditEvent={openEditEvent}
          />
        )}
        {activeScreen === 'goals' && (
          <GoalsScreen onAddGoal={openNewGoal} onEditGoal={openEditGoal} />
        )}
        {activeScreen === 'profile' && (
          <ProfileScreen
            onNavigate={navigate}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onOpenNotifications={() => setNotifModalOpen(true)}
            onOpenUpdates={() => {
              setAutoUpdateResult(null);
              setUpdateModalOpen(true);
            }}
            onLogout={handleLogout}
          />
        )}
        {activeScreen === 'notes' && (
          <QuickNoteScreen onBack={() => navigate('home')} />
        )}
      </View>

      {showBottomNav && (
        <BottomNav
          currentScreen={activeScreen}
          onNavigate={s => navigate(s)}
          onPressFab={() => setQuickAddOpen(true)}
        />
      )}

      <Toast message={toastMessage} />

      {/* Modals */}
      <QuickAddModal
        visible={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onNewTask={() => {
          setQuickAddOpen(false);
          openNewTask();
        }}
        onNewEvent={() => {
          setQuickAddOpen(false);
          openNewEvent();
        }}
        onNewGoal={() => {
          setQuickAddOpen(false);
          openNewGoal();
        }}
        onNewNote={() => {
          setQuickAddOpen(false);
          navigate('notes');
        }}
      />

      <TaskModal
        visible={taskModalOpen}
        editingTask={editingTask}
        categories={categories}
        onAddCategory={addCategory}
        onDeleteCategory={deleteCategory}
        onClose={() => setTaskModalOpen(false)}
        onCreate={addTask}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />

      <EventModal
        visible={eventModalOpen}
        defaultDate={selectedDate}
        editingEvent={editingEvent}
        onClose={() => setEventModalOpen(false)}
        onCreate={ev => {
          addEvent(ev);
          if (ev.date) setSelectedDate(ev.date);
        }}
        onUpdate={(id, updates) => {
          updateEvent(id, updates);
          if (updates.date) setSelectedDate(updates.date);
        }}
        onDelete={deleteEvent}
      />

      <GoalModal
        visible={goalModalOpen}
        editingGoal={editingGoal}
        onClose={() => setGoalModalOpen(false)}
        onCreate={addGoal}
        onUpdate={updateGoal}
        onStep={(id, delta) => {
          stepGoal(id, delta);
          setEditingGoal(prev =>
            prev && prev.id === id
              ? { ...prev, done: Math.max(0, Math.min(prev.total, prev.done + delta)) }
              : prev,
          );
        }}
        onDelete={deleteGoal}
      />

      <SettingsModal
        visible={settingsModalOpen}
        settings={settings}
        onClose={() => setSettingsModalOpen(false)}
        onSave={updateSettings}
      />

      <UpdateModal
        visible={updateModalOpen}
        initialResult={autoUpdateResult}
        onClose={() => setUpdateModalOpen(false)}
        onToast={showToast}
      />

      <NotificationsModal
        visible={notifModalOpen}
        notifications={notifications}
        onClose={() => setNotifModalOpen(false)}
        onMarkAllRead={markAllNotificationsRead}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
