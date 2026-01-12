import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { healthApi } from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function StudentDetail() {
    const { id, name } = useLocalSearchParams(); 
    const router = useRouter();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                const [pRes, sRes] = await Promise.all([
                    healthApi.getStudentProfile(id),
                    healthApi.getStudentStats(id)
                ]);
                
                setProfile(Array.isArray(pRes.data) ? pRes.data[0] : pRes.data);
                setStats(sRes.data);
            } catch (e) {
                console.error(e);
                Alert.alert("Lỗi", "Không thể tải thông tin học viên.");
            } finally {
                setLoading(false);
            }
        };
        fetchStudentData();
    }, [id]);

    if (loading) return <ActivityIndicator size="large" color="#2ecc71" style={{ flex: 1 }} />;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.headerCard}>
                <View style={styles.avatarLarge}>
                    <Text style={styles.avatarTextLarge}>{name ? name[0].toUpperCase() : 'U'}</Text>
                </View>
                <Text style={styles.studentName}>{name || "Học viên"}</Text>
                <Text style={styles.goalText}>Mục tiêu: {profile?.goal || "Chưa xác định"}</Text>
            </View>

            {/* Chỉ số cơ thể */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Chỉ số cơ thể</Text>
                <View style={styles.row}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Chiều cao</Text>
                        <Text style={styles.statValue}>{profile?.height} cm</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Cân nặng</Text>
                        <Text style={styles.statValue}>{profile?.weight} kg</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>BMI</Text>
                        <Text style={[styles.statValue, {color: '#e67e22'}]}>{profile?.bmi}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Nhật ký 7 ngày gần nhất</Text>
                {stats.length > 0 ? stats.slice(0, 7).map((item, index) => (
                    <View key={index} style={styles.logCard}>
                        <Text style={styles.logDate}>{item.date}</Text>
                        <View style={styles.logDetails}>
                            <Text>👟 {item.steps} bước</Text>
                            <Text>💧 {item.water_intake} ml</Text>
                            <Text style={{color: item.heart_rate_status === 'normal' ? '#2ecc71' : '#e74c3c'}}>
                                ❤️ {item.heart_rate} bpm
                            </Text>
                        </View>
                    </View>
                )) : <Text style={styles.emptyText}>Chưa có dữ liệu nhật ký.</Text>}
            </View>

            <TouchableOpacity 
                style={styles.planBtn}
                onPress={() => router.push({ pathname: '/daily-metrics', params: { studentId: id } })}
            >
                <Ionicons name="add-circle-outline" size={24} color="#fff" />
                <Text style={styles.planBtnText}>LẬP KẾ HOẠCH TẬP LUYỆN</Text>
            </TouchableOpacity>
            
            <View style={{ height: 50 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
    headerCard: { backgroundColor: '#fff', borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 20, elevation: 3 },
    avatarLarge: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#2ecc71', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    avatarTextLarge: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
    studentName: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
    goalText: { color: '#7f8c8d', marginTop: 5, fontSize: 14 },
    section: { marginBottom: 25 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    statBox: { backgroundColor: '#fff', padding: 15, borderRadius: 15, width: '31%', alignItems: 'center', elevation: 2 },
    statLabel: { fontSize: 12, color: '#95a5a6', marginBottom: 5 },
    statValue: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
    logCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
    logDate: { fontSize: 14, fontWeight: 'bold', color: '#34495e', marginBottom: 8 },
    logDetails: { flexDirection: 'row', justifyContent: 'space-between' },
    emptyText: { textAlign: 'center', color: '#bdc3c7', marginTop: 10 },
    planBtn: { backgroundColor: '#3498db', flexDirection: 'row', padding: 18, borderRadius: 15, justifyContent: 'center', alignItems: 'center', elevation: 5 },
    planBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 10, fontSize: 16 }
});