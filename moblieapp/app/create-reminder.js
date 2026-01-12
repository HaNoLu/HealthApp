import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { healthApi } from '../services/api';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function CreateReminder() {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [time, setTime] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const router = useRouter();

    useEffect(() => {
        (async () => {
            if (Platform.OS !== 'web') {
                const Notifications = require('expo-notifications');
                const { status } = await Notifications.requestPermissionsAsync();
                if (status === 'granted' && Platform.OS === 'android') {
                    await Notifications.setNotificationChannelAsync('default', {
                        name: 'Default',
                        importance: Notifications.AndroidImportance.MAX,
                        vibrationPattern: [0, 250, 250, 250],
                        lightColor: '#FF231F7C',
                    });
                }
            }
        })();
    }, []);

    const handleSave = async () => {
        if (!title) return Alert.alert("Lỗi", "Vui lòng nhập tiêu đề");

        try {
            const payload = {
                title: title,
                message: message,
                time: time.toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                }),
                is_active: true
            };

            const response = await healthApi.createReminder(payload);

            if (response.status === 201) {
                if (Platform.OS !== 'web') {
                    const Notifications = require('expo-notifications');
                    Notifications.setNotificationHandler({
                        handleNotification: async () => ({
                            shouldShowAlert: true,
                            shouldPlaySound: true,
                            shouldSetBadge: false,
                        }),
                    });

                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title: `🔔 Nhắc nhở: ${title}`,
                            body: message || "Đã đến giờ rồi!",
                        },
                        trigger: {
                            channelId: 'default',
                            hour: time.getHours(),
                            minute: time.getMinutes(),
                            repeats: true,
                        },
                    });
                }

                Alert.alert("Thành công", "Đã lưu nhắc nhở!");
                router.back();
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể lưu vào hệ thống.");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Thêm nhắc nhở mới</Text>

            <TextInput
                style={styles.input}
                placeholder="Tiêu đề (VD: Uống nước)"
                value={title}
                onChangeText={setTitle}
            />

            <TextInput
                style={[styles.input, { height: 80 }]}
                placeholder="Nội dung"
                multiline
                value={message}
                onChangeText={setMessage}
            />

            <TouchableOpacity style={styles.timeBtn} onPress={() => setShowPicker(true)}>
                <Text style={styles.timeText}>
                    ⏰ Giờ: {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </TouchableOpacity>

            {showPicker && (
                <DateTimePicker
                    value={time}
                    mode="time"
                    is24Hour={true}
                    onChange={(event, selectedDate) => {
                        setShowPicker(false);
                        if (selectedDate) setTime(selectedDate);
                    }}
                />
            )}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>LƯU NHẮC NHỞ</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 25, backgroundColor: '#fff' },
    header: { fontSize: 24, fontWeight: 'bold', marginTop: 50, marginBottom: 30, color: '#2c3e50' },
    input: { borderBottomWidth: 1, borderColor: '#eee', marginBottom: 25, fontSize: 16, padding: 10 },
    timeBtn: { padding: 20, backgroundColor: '#f8f9fa', borderRadius: 15, alignItems: 'center', marginBottom: 40 },
    timeText: { fontSize: 18, color: '#2c3e50' },
    saveBtn: { backgroundColor: '#2ecc71', padding: 18, borderRadius: 15, alignItems: 'center' },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 17 }
});