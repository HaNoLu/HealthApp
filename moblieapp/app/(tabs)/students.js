import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { healthApi } from '../../services/api';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MyStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await healthApi.getMyStudents();
                setStudents(res.data);
            } catch (e) {
                console.log(e);
            } finally { setLoading(false); }
        };
        fetchStudents();
    }, []);

    if (loading) return <ActivityIndicator size="large" color="#2ecc71" style={{flex: 1}} />;

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Học viên của tôi</Text>
            <FlatList
                data={students}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity 
                        style={styles.card}
                        onPress={() => router.push({ pathname: '/student-detail', params: { id: item.id, name: item.username } })}
                    >
                        <Text style={styles.name}>{item.last_name} {item.first_name}</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20, paddingTop: 50 },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 15, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    name: { fontSize: 16, fontWeight: '600' }
});