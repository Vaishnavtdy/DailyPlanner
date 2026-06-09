import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { FAB, SegmentedButtons, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingSpinner } from '../../components/common';
import { CreateTaskModal, TaskCard } from '../../components/task';
import type { TaskFormData } from '../../components/task/CreateTaskModal';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';
import type { Task } from '../../types';

type FilterKey = 'all' | 'active' | 'completed';

const FILTER_OPTIONS: { value: FilterKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

function filterTasks(tasks: Task[], filter: FilterKey): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    default:
      return tasks;
  }
}

export function TasksScreen() {
  const theme = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const addTask = useTaskStore((state) => state.addTask);
  const editTask = useTaskStore((state) => state.editTask);
  const removeTask = useTaskStore((state) => state.removeTask);
  const toggleComplete = useTaskStore((state) => state.toggleComplete);

  const [filter, setFilter] = useState<FilterKey>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (user) fetchTasks(user.id);
  }, [user, fetchTasks]);

  const visibleTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter]);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalVisible(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingTask(null);
  };

  const handleSubmit = async (data: TaskFormData) => {
    if (editingTask) {
      await editTask({
        id: editingTask.id,
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate,
        dueTime: data.dueTime,
        category: data.category,
        color: data.color,
        reminderEnabled: data.reminderEnabled,
        reminderTime: data.reminderTime,
      });
    } else if (user) {
      await addTask(user.id, {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate,
        dueTime: data.dueTime,
        category: data.category,
        color: data.color,
        reminderEnabled: data.reminderEnabled,
        reminderTime: data.reminderTime,
      });
    }
  };

  const handleDelete = () => {
    if (!editingTask) return;
    const taskToDelete = editingTask;
    Alert.alert('Delete task', `Delete "${taskToDelete.title}"? This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeTask(taskToDelete.id);
          closeModal();
        },
      },
    ]);
  };

  // SafeAreaView with edges={['top']} pins the top of the layout to the bottom
  // of the status bar. The sticky header sits in that safe zone; only the
  // FlatList below it scrolls, so list items never enter the status bar region.
  // The tab navigator owns the bottom edge.
  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.header, { padding: theme.spacing.md, paddingTop: 16 }]}>
        <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
          Your tasks
        </Text>
        <SegmentedButtons
          value={filter}
          onValueChange={(value) => setFilter(value as FilterKey)}
          buttons={FILTER_OPTIONS}
          style={styles.segmented}
        />
      </View>

      {isLoading && tasks.length === 0 ? (
        <LoadingSpinner fullScreen message="Loading your tasks..." />
      ) : (
        <FlatList
          data={visibleTasks}
          keyExtractor={(task) => task.id}
          contentContainerStyle={[styles.listContent, { padding: theme.spacing.md }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TaskCard task={item} onToggleComplete={toggleComplete} onPress={openEditModal} />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="clipboard-text-outline"
              title={filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
              description={
                filter === 'all'
                  ? 'Tap the + button to add your first task.'
                  : 'Switch filters or add a new task to see it here.'
              }
            />
          }
        />
      )}

      <FAB
        icon="plus"
        label="Add task"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color={theme.colors.onPrimary}
        onPress={openCreateModal}
      />

      <CreateTaskModal
        visible={modalVisible}
        editingTask={editingTask}
        onClose={closeModal}
        onSubmit={handleSubmit}
        onDelete={editingTask ? handleDelete : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    gap: 16,
  },
  segmented: {
    alignSelf: 'stretch',
  },
  listContent: {
    flexGrow: 1,
    paddingTop: 0,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
});
