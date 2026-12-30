import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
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
import type { CalendarEvent, GoalItem, ScreenName, TaskItem } from '../types';

export const AppNavigator: React.FC = () => {
  const { isDark, theme } = useTheme();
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

  const [screen, setScreen] = useState<ScreenName>('onboarding');
  const [taskInitialFilter, setTaskInitialFilter] = useState<string>('All');
  const [selectedDay, setSelectedDay] = useState<number>(23);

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

  // Auto-route based on SSE OAuth session state
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && screen === 'onboarding') {
      setScreen('home');
    } else if (!isAuthenticated && screen !== 'onboarding') {
      setScreen('onboarding');
    }
  }, [isLoading, isAuthenticated, screen]);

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
    navigate('onboarding');
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: theme.bg }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={theme.brand} />
      </View>
    );
  }

  const showBottomNav = isAuthenticated && screen !== 'onboarding' && screen !== 'notes';

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBar style={screen === 'profile' || isDark ? 'light' : 'dark'} />

      <View style={styles.content}>
        {(!isAuthenticated || screen === 'onboarding') && (
          <OnboardingScreen onContinueWithSSE={handleContinueWithSSE} />
        )}
        {isAuthenticated && screen === 'home' && (
          <HomeScreen
            onNavigate={navigate}
            onAddTask={openNewTask}
            onEditTask={openEditTask}
            onOpenNotifications={() => setNotifModalOpen(true)}
          />
        )}
        {isAuthenticated && screen === 'analytics' && (
          <AnalyticsScreen onBack={() => navigate('home')} />
        )}
        {isAuthenticated && screen === 'tasks' && (
          <TasksScreen
            key={taskInitialFilter}
            initialFilter={taskInitialFilter}
            onAddTask={openNewTask}
            onEditTask={openEditTask}
          />
        )}
        {isAuthenticated && screen === 'calendar' && (
          <CalendarScreen
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onAddEvent={openNewEvent}
            onEditEvent={openEditEvent}
          />
        )}
        {isAuthenticated && screen === 'goals' && (
          <GoalsScreen onAddGoal={openNewGoal} onEditGoal={openEditGoal} />
        )}
        {isAuthenticated && screen === 'profile' && (
          <ProfileScreen
            onNavigate={navigate}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onOpenNotifications={() => setNotifModalOpen(true)}
            onOpenUpdates={() => setUpdateModalOpen(true)}
            onLogout={handleLogout}
          />
        )}
        {isAuthenticated && screen === 'notes' && (
          <QuickNoteScreen onBack={() => navigate('home')} />
        )}
      </View>

      {showBottomNav && (
        <BottomNav
          currentScreen={screen}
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
        defaultDay={selectedDay}
        editingEvent={editingEvent}
        onClose={() => setEventModalOpen(false)}
        onCreate={ev => {
          addEvent(ev);
          setSelectedDay(ev.day);
        }}
        onUpdate={(id, updates) => {
          updateEvent(id, updates);
          if (updates.day) setSelectedDay(updates.day);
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
