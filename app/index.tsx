import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';
import { useTheme } from '../contexts/ThemeContext';

type Filter = 'all' | 'active' | 'completed';

type Todo = {
  _id: string;
  text: string;
  description?: string;
  completed: boolean;
  userId?: string;
};

export default function HomeScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [newTodoText, setNewTodoText] = useState('');

  // Use a default empty array if todos is undefined
  const todos = useQuery(api.todo.getTodos, { userId: 'user1' }) || [];
  const createTodo = useMutation(api.todo.createTodo);
  const updateTodo = useMutation(api.todo.updateTodo);
  const deleteTodo = useMutation(api.todo.deleteTodo);

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const handleAddTodo = async () => {
    if (newTodoText.trim()) {
      await createTodo({
        text: newTodoText.trim(),
        userId: 'user1',
      });
      setNewTodoText('');
    }
  };

  const handleToggleComplete = async (id: string | any, completed: boolean) => {
    await updateTodo({ id: id as any, completed: !completed });
  };

  const handleDeleteTodo = async (id: string | any) => {
    await deleteTodo({ id: id as any });
  };

  const activeTodos = todos.filter(t => !t.completed).length;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Todo App</Text>
          <TouchableOpacity 
            style={[styles.themeToggle, { backgroundColor: colors.primary }]}
            onPress={toggleTheme}
          >
            <Text style={styles.themeText}>{theme === 'dark' ? '🌙' : '☀️'}</Text>
          </TouchableOpacity>
        </View>

        {/* Add Todo */}
        <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Add a new todo..."
            placeholderTextColor={colors.textSecondary}
            value={newTodoText}
            onChangeText={setNewTodoText}
            onSubmitEditing={handleAddTodo}
            returnKeyType="done"
          />
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={handleAddTodo}
          >
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={[styles.filters, { backgroundColor: colors.surface }]}>
          {(['all', 'active', 'completed'] as Filter[]).map((filterType) => (
            <TouchableOpacity
              key={filterType}
              style={[
                styles.filterButton,
                filter === filterType && { backgroundColor: colors.primary }
              ]}
              onPress={() => setFilter(filterType)}
            >
              <Text style={[
                styles.filterText,
                { color: filter === filterType ? '#FFF' : colors.text }
              ]}>
                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Todo List */}
        <ScrollView style={styles.todoList} showsVerticalScrollIndicator={false}>
          {filteredTodos.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {todos.length === 0 ? 'No todos yet. Add one above!' : 'No todos match your filter.'}
              </Text>
            </View>
          ) : (
            filteredTodos.map((todo) => (
              <View 
                key={todo._id} 
                style={[
                  styles.todoItem, 
                  { 
                    backgroundColor: colors.surface,
                    borderLeftColor: todo.completed ? colors.success : colors.primary 
                  }
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.checkbox,
                    {
                      borderColor: todo.completed ? colors.success : colors.primary,
                      backgroundColor: todo.completed ? colors.success : 'transparent',
                    },
                  ]}
                  onPress={() => handleToggleComplete(todo._id, todo.completed)}
                >
                  {todo.completed && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>

                <View style={styles.todoContent}>
                  <Text
                    style={[
                      styles.todoText,
                      {
                        color: colors.text,
                        textDecorationLine: todo.completed ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {todo.text}
                  </Text>
                  {todo.description && (
                    <Text style={[styles.description, { color: colors.textSecondary }]}>
                      {todo.description}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteTodo(todo._id)}
                >
                  <Text style={[styles.deleteText, { color: colors.error }]}>×</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>

        {/* Stats */}
        {todos.length > 0 && (
          <View style={[styles.stats, { borderTopColor: colors.border }]}>
            <Text style={[styles.statsText, { color: colors.textSecondary }]}>
              {activeTodos} {activeTodos === 1 ? 'item' : 'items'} left
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  themeToggle: {
    padding: 10,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeText: {
    fontSize: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    marginBottom: 20,
    padding: 4,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    height: 44,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  filters: {
    flexDirection: 'row',
    borderRadius: 8,
    marginBottom: 20,
    padding: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  filterText: {
    fontWeight: '500',
    fontSize: 14,
  },
  todoList: {
    flex: 1,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderLeftWidth: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  todoContent: {
    flex: 1,
  },
  todoText: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  description: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  deleteButton: {
    padding: 8,
  },
  deleteText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  stats: {
    paddingTop: 16,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    fontWeight: '500',
  },
});