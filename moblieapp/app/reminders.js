import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { healthApi } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ReminderScreen() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchReminders = async () => {
    try {
      const response = await healthApi.getReminders();
      setReminders(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleDelete = (id) => {
    Alert.alert("Xác nhận", "Bạn muốn xóa nhắc nhở này?", [
      { text: "Hủy" },
      { 
        text: "Xóa", 
        onPress: async () => {
          try {
            await healthApi.deleteReminder(id);
            fetchReminders();
          } catch (error) {
            Alert.alert("Lỗi", "Không thể xóa nhắc nhở");
          }
        } 
      }
    ]);
  };

  if (loading) return <ActivityIndicator size="large" color="#2ecc71" style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Nhắc nhở của tôi</Text>
        <TouchableOpacity onPress={() => router.push('/create-reminder')}>
          <Ionicons name="add-circle" size={40} color="#2ecc71" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconContainer}>
              <Ionicons 
                name={item.title?.toLowerCase().includes('nước') ? "water" : "alarm-outline"} 
                size={28} 
                color="#3498db" 
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>{item.title}</Text>
              <Text style={styles.messageText}>{item.message}</Text>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={14} color="#7f8c8d" />
                <Text style={styles.timeText}> {item.time}</Text>
                {item.is_active && <Text style={styles.activeTag}> • Đang bật</Text>}
              </View>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={22} color="#e74c3c" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có nhắc nhở nào</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 40, 
    marginBottom: 20 
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50' },
  card: { 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 16, 
    marginBottom: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ebf5fb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  reminderTitle: { fontSize: 17, fontWeight: '700', color: '#34495e' },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  timeText: { color: '#7f8c8d', fontSize: 14 },
  activeTag: { color: '#2ecc71', fontSize: 12, fontWeight: '600' },
  deleteBtn: { padding: 5 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#bdc3c7', fontSize: 16 }
});