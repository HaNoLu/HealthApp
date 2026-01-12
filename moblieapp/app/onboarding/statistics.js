import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, FlatList } from 'react-native';
import { healthApi } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function StatisticsScreen() {
    const [tab, setTab] = useState('week');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [tab]);

    const loadData = async () => {
        setLoading(true);
        try {
            const response = tab === 'week' 
                ? await healthApi.getWeeklyStats() 
                : await healthApi.getYearlyStats();
            setData(response.data);
        } catch (error) {
            console.error("Lỗi tải thống kê:", error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Ionicons name="calendar-outline" size={18} color="#2ecc71" />
                <Text style={styles.dateText}>
                    {tab === 'week' ? item.date : new Date(item.month).toLocaleDateString('vi-VN', {month: 'long', year: 'numeric'})}
                </Text>
            </View>
            
            <View style={styles.statsRow}>
                <View style={styles.statDetail}>
                    <Text style={styles.statLabel}>👣 Bước chân</Text>
                    <Text style={styles.statValue}>{(item.total_steps || item.avg_steps || 0).toLocaleString()}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statDetail}>
                    <Text style={styles.statLabel}>💧 Lượng nước</Text>
                    <Text style={styles.statValue}>{item.total_water || item.avg_water || 0} L</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.mainTitle}>Thống kê sức khỏe</Text>
            <View style={styles.tabBar}>
                <TouchableOpacity 
                    style={[styles.tabButton, tab === 'week' && styles.activeTab]} 
                    onPress={() => setTab('week')}
                >
                    <Text style={[styles.tabText, tab === 'week' && styles.activeTabText]}>7 Ngày qua</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tabButton, tab === 'year' && styles.activeTab]} 
                    onPress={() => setTab('year')}
                >
                    <Text style={[styles.tabText, tab === 'year' && styles.activeTabText]}>Các tháng trong năm</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#2ecc71" style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={data}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => index.toString()}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={<Text style={styles.emptyText}>Chưa có dữ liệu thống kê cho giai đoạn này.</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9', paddingHorizontal: 20 },
    mainTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 50, marginBottom: 20, color: '#2c3e50' },
    tabBar: { flexDirection: 'row', backgroundColor: '#eee', borderRadius: 12, padding: 4, marginBottom: 20 },
    tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
    activeTab: { backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1 },
    tabText: { fontSize: 14, color: '#7f8c8d', fontWeight: '500' },
    activeTabText: { color: '#2ecc71', fontWeight: 'bold' },
    listContent: { paddingBottom: 20 },
    card: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 12, elevation: 1 },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0', paddingBottom: 8 },
    dateText: { marginLeft: 8, fontSize: 15, fontWeight: '600', color: '#34495e' },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
    statDetail: { alignItems: 'center', flex: 1 },
    statLabel: { fontSize: 12, color: '#95a5a6', marginBottom: 4 },
    statValue: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
    divider: { width: 1, height: 30, backgroundColor: '#f0f0f0' },
    emptyText: { textAlign: 'center', marginTop: 30, color: '#bdc3c7' }
});