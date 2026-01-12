import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { healthApi } from '../services/api';
import { Picker } from '@react-native-picker/picker';

export default function RegisterScreen() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        email: '',
        role: 'USER'
    });
    const router = useRouter();

    const handleRegister = async () => {
        if (!formData.username || !formData.password || !formData.email) {
            Alert.alert("Lỗi", "Vui lòng điền các thông tin bắt buộc!");
            return;
        }

        try {
            await healthApi.register(formData);
            Alert.alert("Thành công", "Đã tạo tài khoản. Vui lòng đăng nhập!", [
                { text: "OK", onPress: () => router.replace('/') }
            ]);
        } catch (error) {
            console.error(error.response?.data);
            Alert.alert("Lỗi", "Đăng ký không thành công. Tên đăng nhập có thể đã tồn tại.");
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>ĐĂNG KÝ TÀI KHOẢN</Text>
            <TextInput placeholder="Tên đăng nhập *" style={styles.input} onChangeText={(txt) => setFormData({...formData, username: txt})} />
            <TextInput placeholder="Mật khẩu *" secureTextEntry style={styles.input} onChangeText={(txt) => setFormData({...formData, password: txt})} />
            <TextInput placeholder="Email *" style={styles.input} onChangeText={(txt) => setFormData({...formData, email: txt})} />
            <TextInput placeholder="Họ" style={styles.input} onChangeText={(txt) => setFormData({...formData, last_name: txt})} />
            <TextInput placeholder="Tên" style={styles.input} onChangeText={(txt) => setFormData({...formData, first_name: txt})} />
            <Text style={styles.label}>Bạn đăng ký với vai trò:</Text>
            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={formData.role}
                    onValueChange={(val) => setFormData({...formData, role: val})}
                >
                    <Picker.Item label="Người dùng thường" value="USER" />
                    <Picker.Item label="Chuyên gia / HLV" value="EXPERT" />
                </Picker>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleRegister}>
                <Text style={styles.btnText}>TẠO TÀI KHOẢN</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.link}>Quay lại Đăng nhập</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 30, backgroundColor: '#fff', flexGrow: 1, justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30, color: '#2ecc71' },
    input: { borderBottomWidth: 1, borderColor: '#ddd', marginBottom: 20, padding: 10 },
    label: { marginTop: 10, color: '#666' },
    pickerContainer: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginVertical: 10 },
    btn: { backgroundColor: '#2ecc71', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
    btnText: { color: '#fff', fontWeight: 'bold' },
    link: { textAlign: 'center', marginTop: 20, color: '#3498db' }
});