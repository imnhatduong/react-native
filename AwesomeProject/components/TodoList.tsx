import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';

type Todo = {
  id: string;
  title: string;
};

export const TodoList = () => {
  const [tasks, setTasks] = useState<Todo[]>([]);
  const [task, setTask] = useState('');

  const addTask = () => {
    if (task.trim()) {
      setTasks([...tasks, {id: Date.now().toString(), title: task}]);
      setTask('');
    } else {
      Alert.alert('Task cannot be empty');
    }
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(item => item.id !== id));
  };

  const renderTask = ({item}: {item: Todo}) => (
    <TouchableOpacity onPress={() => removeTask(item.id)} style={styles.task}>
      <Text style={styles.taskText}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>To-Do List</Text>
      <TextInput
        style={styles.input}
        placeholder="Add a task"
        value={task}
        onChangeText={setTask}
      />
      <Button title="Add Task" onPress={addTask} />
      <FlatList
        data={tasks}
        keyExtractor={item => item.id}
        renderItem={renderTask}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    width: '100%',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    padding: 8,
    marginBottom: 10,
  },
  list: {
    marginTop: 20,
  },
  task: {
    padding: 15,
    backgroundColor: '#e0f7fa',
    borderRadius: 5,
    marginBottom: 10,
  },
  taskText: {
    fontSize: 16,
  },
});
