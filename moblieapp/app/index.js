import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { healthApi } from '../services/api';

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async () => {
        setLoading(true);
        try {
            const res = await healthApi.login(username, password);

            const token = res.data.access_token;
            await SecureStore.setItemAsync('userToken', token);

            const userRes = await healthApi.getCurrentUser();
            const user = userRes.data;

            if (user.role === 'EXPERT') {
                router.replace('/(tabs)/main');
            } else {
                const profileRes = await healthApi.getProfile();
                const hasProfile = profileRes.data && (Array.isArray(profileRes.data) ? profileRes.data.length > 0 : !!profileRes.data);

                if (hasProfile) {
                    router.replace('/(tabs)/main');
                } else {
                    router.replace('/onboarding/profile');
                }
            }
        } catch (e) {
            console.log(e.response?.data); 
            Alert.alert("Lỗi", "Đăng nhập thất bại.");
        }
        finally {
            setLoading(false);
        }
};

return (
    <View style={styles.container}>
        <Text style={styles.logo}>🛡️ HEALTH APP</Text>

        <TextInput
            placeholder="Tên đăng nhập"
            style={styles.input}
            onChangeText={setUsername}
            autoCapitalize="none"
        />

        <TextInput
            placeholder="Mật khẩu"
            secureTextEntry
            style={styles.input}
            onChangeText={setPassword}
        />

        <TouchableOpacity
            style={styles.btn}
            onPress={handleLogin}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.btnText}>ĐĂNG NHẬP</Text>
            )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.link}>Chưa có tài khoản? Đăng ký ngay</Text>
        </TouchableOpacity>
    </View>
);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 30,
        backgroundColor: '#fff'
    },
    logo: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 40,
        color: '#2ecc71'
    },
    input: {
        borderBottomWidth: 1,
        borderColor: '#ddd',
        marginBottom: 20,
        padding: 10,
        fontSize: 16
    },
    btn: {
        backgroundColor: '#2ecc71',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center'
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold'
    },
    link: {
        textAlign: 'center',
        marginTop: 20,
        color: '#3498db'
    }
});