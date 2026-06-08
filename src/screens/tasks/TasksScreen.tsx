import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { Button, Dialog, FAB, Portal, SegmentedButtons, Text } from 'react-native-paper';
import { CustomInput, EmptyState, LoadingSpinner } from '../../components/common';
import { TaskCard } from '../../components/task';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';
import type { Priority, Task } from '../../types';
import { todayISODate } from '../../utils/date';

type FilterKey = 'all' | 'active' | 'completed';

const FILTER_OPTIONS: { value: FilterKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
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
  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  useEffect(() => {
    if (user) fetchTasks(user.id);
  }, [user, fetchTasks]);

  const visibleTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter]);

  const resetForm = () => {
    setEditingTask(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogVisible(true);
  };

  const openEditDialog = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setIsDialogVisible(true);
  };

  const closeDialog = () => {
    setIsDialogVisible(false);
    resetForm();
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    if (editingTask) {
      editTask({
        id: editingTask.id,
        title: title.trim(),
        description: description.trim(),
        priority,
      });
    } else if (user) {
      addTask(user.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: todayISODate(),
      });
    }
    closeDialog();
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
          closeDialog();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { padding: theme.spacing.md }]}>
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
            <TaskCard task={item} onToggleComplete={toggleComplete} onPress={openEditDialog} />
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
        onPress={openCreateDialog}
      />

      <Portal>
        <Dialog visible={isDialogVisible} onDismiss={closeDialog}>
          <Dialog.Title>{editingTask ? 'Edit task' : 'New task'}</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <CustomInput
              label="Title"
              value={title}
              onChangeText={setTitle}
              placeholder="What do you need to do?"
              icon="format-title"
            />
            <CustomInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Add details (optional)"
              icon="text-long"
              multiline
              numberOfLines={3}
            />
            <Text style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}>
              Priority
            </Text>
            <SegmentedButtons
              value={priority}
              onValueChange={(value) => setPriority(value as Priority)}
              buttons={PRIORITY_OPTIONS}
            />
          </Dialog.Content>
          <Dialog.Actions>
            {editingTask && (
              <Button onPress={handleDelete} textColor={theme.colors.error}>
                Delete
              </Button>
            )}
            <Button onPress={closeDialog} textColor={theme.custom.textSecondary}>
              Cancel
            </Button>
            <Button onPress={handleSubmit} disabled={!title.trim()}>
              {editingTask ? 'Save' : 'Add'}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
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
  dialogContent: {
    gap: 12,
  },
});
