import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { healthApi } from './../services/api'; 
import { useRouter } from 'expo-router';

export default function EditProfileScreen() {
    const [formData, setFormData] = useState({
        height: '',
        weight: '',
        age: '',
        goal: ''
    });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadCurrentData = async () => {
            try {
                const response = await healthApi.getProfile();
                const p = Array.isArray(response.data) ? response.data[0] : response.data;
                if (p) {
                    setFormData({
                        height: p.height.toString(),
                        weight: p.weight.toString(),
                        age: p.age.toString(),
                        goal: p.goal || ''
                    });
                }
            } catch (error) {
                console.log("Lỗi tải dữ liệu cũ:", error.message);
            } finally {
                setFetching(false);
            }
        };
        loadCurrentData();
    }, []);

    const handleUpdate = async () => {
        if (!formData.height || !formData.weight || !formData.age) {
            return Alert.alert("Thông báo", "Vui lòng nhập đủ thông tin");
        }

        setLoading(true);
        try {
            const payload = {
                height: parseFloat(formData.height),
                weight: parseFloat(formData.weight),
                age: parseInt(formData.age),
                goal: formData.goal
            };
            
            const response = await healthApi.updateProfile(payload);
            
            if (response.status === 200 || response.status === 201) {
                Alert.alert("Thành công", "Đã cập nhật hồ sơ sức khỏe!");
                router.back(); 
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể lưu dữ liệu vào hệ thống.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return <ActivityIndicator size="large" color="#2ecc71" style={{flex: 1}} />;

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>Chỉnh sửa hồ sơ</Text>
            
            <View style={styles.form}>
                <Text style={styles.label}>Chiều cao (cm)</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric"
                    value={formData.height}
                    onChangeText={(v) => setFormData({...formData, height: v})}
                />

                <Text style={styles.label}>Cân nặng (kg)</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric"
                    value={formData.weight}
                    onChangeText={(v) => setFormData({...formData, weight: v})}
                />

                <Text style={styles.label}>Tuổi</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric"
                    value={formData.age}
                    onChangeText={(v) => setFormData({...formData, age: v})}
                />

                <Text style={styles.label}>Mục tiêu tập luyện</Text>
                <TextInput 
                    style={[styles.input, {height: 100}]} 
                    multiline
                    value={formData.goal}
                    onChangeText={(v) => setFormData({...formData, goal: v})}
                    placeholder="VD: Giảm cân, tăng cơ..."
                />
            </View>

            <TouchableOpacity 
                style={[styles.saveBtn, loading && {backgroundColor: '#95a5a6'}]} 
                onPress={handleUpdate} 
                disabled={loading}
            >
                <Text style={styles.saveText}>{loading ? "ĐANG LƯU..." : "LƯU THAY ĐỔI"}</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', padding: 20 },
    header: { fontSize: 24, fontWeight: 'bold', marginTop: 50, marginBottom: 20 },
    form: { marginBottom: 20 },
    label: { fontSize: 14, color: '#7f8c8d', marginBottom: 5, fontWeight: '600' },
    input: { backgroundColor: '#f8f9fa', borderRadius: 12, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
    saveBtn: { backgroundColor: '#2ecc71', padding: 16, borderRadius: 12, alignItems: 'center' },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});