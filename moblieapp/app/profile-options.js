import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function ProfileOptions() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Quản lý hồ sơ & Chỉ số</Text>
      
      <View style={styles.menuContainer}>
        <TouchableOpacity 
          style={styles.optionCard} 
          onPress={() => router.push('/onboarding/profile')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#3498db' }]}>
            <Ionicons name="person-card-outline" size={40} color="#fff" />
          </View>
          <Text style={styles.optionTitle}>Thông tin hồ sơ</Text>
          <Text style={styles.optionSub}>Xem Profile và chỉ số BMI</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.optionCard} 
          onPress={() => router.push('/daily-metrics')}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#2ecc71' }]}>
            <Ionicons name="stats-chart-outline" size={40} color="#fff" />
          </View>
          <Text style={styles.optionTitle}>Nhập chỉ số hàng ngày</Text>
          <Text style={styles.optionSub}>BMI, Nước, Bước chân, Nhịp tim</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20, justifyContent: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 40, color: '#2c3e50' },
  menuContainer: { gap: 20 },
  optionCard: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  iconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  optionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  optionSub: { fontSize: 14, color: '#7f8c8d', marginTop: 5 }
});