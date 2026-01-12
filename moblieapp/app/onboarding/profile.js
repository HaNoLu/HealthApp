import React, { useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { healthApi } from '../../services/api';
import { useRouter, useFocusEffect } from 'expo-router';

export default function ProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await healthApi.getProfile();

      if (response.data) {
        const data = Array.isArray(response.data) ? response.data[0] : response.data;
        setProfile(data);
      }
    } catch (error) {
      console.error("Lỗi tải Profile:", error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#2ecc71" style={styles.center} />;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Hồ sơ sức khỏe</Text>

      {profile ? (
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Tuổi:</Text>
            <Text style={styles.value}>{profile.age}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Cân nặng:</Text>
            <Text style={styles.value}>{profile.weight} kg</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Chiều cao:</Text>
            <Text style={styles.value}>{profile.height} cm</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>BMI:</Text>
            <Text style={[styles.value, styles.bmiValue]}>{profile.bmi}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Mục tiêu:</Text>
            <Text style={styles.value}>{profile.goal || "Chưa thiết lập"}</Text>
          </View>

          <TouchableOpacity
            style={styles.updateBtn}
            onPress={() => router.push('/edit-profile')}
          >
            <Text style={styles.updateText}>CHỈNH SỬA THÔNG SỐ</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.infoText}>Bạn chưa có hồ sơ sức khỏe!</Text>
          <TouchableOpacity
            style={styles.updateBtn}
            onPress={() => router.push('/onboarding/profile')}
          >
            <Text style={styles.updateText}>TẠO HỒ SƠ NGAY</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginTop: 40, marginBottom: 20, color: '#2c3e50' },
  card: { backgroundColor: '#fff', padding: 25, borderRadius: 20, elevation: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#f1f1f1', paddingBottom: 5 },
  label: { fontSize: 16, color: '#7f8c8d' },
  value: { fontSize: 16, fontWeight: '600', color: '#2c3e50' },
  bmiValue: { color: '#27ae60', fontWeight: 'bold' },
  updateBtn: { backgroundColor: '#2ecc71', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  updateText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  infoText: { fontSize: 16, color: '#95a5a6', marginBottom: 20 },
  emptyContainer: { alignItems: 'center', marginTop: 50 }
});