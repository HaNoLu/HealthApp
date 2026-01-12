import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { healthApi } from '../../services/api';

const { width } = Dimensions.get('window');

export default function UserHome() {
    const router = useRouter();
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                const res = await healthApi.getCurrentUser();
                setRole(res.data.role); // 'USER' hoặc 'EXPERT'
            } catch (e) {
                console.error("Lỗi xác định vai trò:", e);
            } finally {
                setLoading(false);
            }
        };
        fetchUserRole();
    }, []);

    const getMenuItems = () => {
        const items = [
            { id: '1', title: 'Quản lý hồ sơ', icon: 'person-outline', route: '/profile-options', color: '#3498db' },
            { id: '2', title: 'Lập kế hoạch', icon: 'calendar-outline', route: '/daily-metrics', color: '#e67e22' },
            { id: '3', title: 'Nhắc nhở sức khỏe', icon: 'notifications-outline', route: '/reminders', color: '#9b59b6' },
            { id: '5', title: 'Thống kê báo cáo', icon: 'bar-chart-outline', route: '/onboarding/statistics', color: '#e74c3c' },
        ];

        if (role === 'EXPERT') {
            items.push(
                { id: 'exp1', title: 'Quản lý học viên', icon: 'people-outline', route: '/(tabs)/students', color: '#2ecc71' },
                );
        } else {
            items.push(
                { id: '4', title: 'Huấn luyện viên', icon: 'medal-outline', route: '/onboarding/expert-list', color: '#1abc9c' }
            );
        }
        
        return items;
    };

    const handleLogout = () => {
        Alert.alert("Xác nhận", "Bạn có chắc chắn muốn đăng xuất không?", [
            { text: "Hủy", style: "cancel" },
            { 
                text: "Đăng xuất", 
                style: "destructive",
                onPress: async () => {
                    try {
                        await SecureStore.deleteItemAsync('userToken');
                        router.replace('/'); 
                    } catch (error) {
                        console.error("Lỗi khi đăng xuất:", error);
                    }
                } 
            }
        ]);
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity 
            style={[styles.menuCard, { borderTopColor: item.color }]} 
            onPress={() => router.push(item.route)}
        >
            <View style={[styles.iconCircle, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon} size={28} color={item.color} />
            </View>
            <Text style={styles.menuTitle}>{item.title}</Text>
        </TouchableOpacity>
    );

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2ecc71" /></View>;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>
                        {role === 'EXPERT' ? 'Chào Chuyên gia! 👨‍⚕️' : 'Xin chào! 👋'}
                    </Text>
                    <Text style={styles.subWelcome}>
                        {role === 'EXPERT' ? 'Quản lý học viên hôm nay' : 'Bắt đầu ngày mới khỏe mạnh'}
                    </Text>
                </View>
                <TouchableOpacity onPress={() => router.push('/profile-options')}>
                    <Ionicons name="person-circle" size={50} color="#fff" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={getMenuItems()}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                numColumns={2}
                contentContainerStyle={styles.list}
                ListHeaderComponent={<Text style={styles.sectionTitle}>Chức năng hệ thống</Text>}
                ListFooterComponent={<View style={{ height: 20 }} />}
            />

            <View style={styles.footer}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#fff" />
                    <Text style={styles.logoutText}>Đăng xuất</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { 
        padding: 30, 
        paddingTop: 60, 
        backgroundColor: '#2ecc71', 
        borderBottomLeftRadius: 30, 
        borderBottomRightRadius: 30,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    welcome: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    subWelcome: { color: '#e8f5e9', marginTop: 5 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 15, marginTop: 10, color: '#2c3e50' },
    list: { padding: 15 },
    menuCard: { 
        backgroundColor: '#fff', 
        width: (width / 2) - 25, 
        margin: 10, 
        padding: 20, 
        borderRadius: 20, 
        alignItems: 'center',
        borderTopWidth: 4,
        elevation: 4,
    },
    iconCircle: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    menuTitle: { fontWeight: '700', textAlign: 'center', fontSize: 13, color: '#34495e' },
    footer: { padding: 20 },
    logoutButton: {
        backgroundColor: '#e74c3c',
        flexDirection: 'row',
        paddingVertical: 14,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 }
});