import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { healthApi } from '../../services/api';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ExpertListScreen() {
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentExpertId, setCurrentExpertId] = useState(null); 
    const router = useRouter();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [uRes, eRes] = await Promise.all([
                healthApi.getCurrentUser(),
                healthApi.getExperts()
            ]);
            setExperts(eRes.data);
            if (uRes.data && uRes.data.coach) {
                setCurrentExpertId(uRes.data.coach);
            }
        } catch (e) {
            Alert.alert("Lỗi", "Không thể tải dữ liệu.");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (expertId, isCancel) => {
        const title = isCancel ? "Hủy kết nối" : "Kết nối chuyên gia";
        const msg = isCancel 
            ? "Bạn muốn dừng làm việc với chuyên gia này?" 
            : "Bạn muốn chọn chuyên gia này hướng dẫn tập luyện?";

        Alert.alert(title, msg, [
            { text: "Quay lại", style: "cancel" },
            { 
                text: isCancel ? "Hủy kết nối" : "Đồng ý", 
                onPress: async () => {
                    try {
                        await healthApi.selectExpert(isCancel ? null : expertId); 
                        setCurrentExpertId(isCancel ? null : expertId);
                        
                        Alert.alert(
                            "Thành công", 
                            isCancel ? "Đã hủy kết nối." : "Bạn đã có huấn luyện viên mới!"
                        );
                    } catch (e) {
                        Alert.alert("Lỗi", "Thao tác thất bại.");
                    }
                } 
            }
        ]);
    };

    if (loading) return (
        <View style={styles.center}><ActivityIndicator size="large" color="#2ecc71" /></View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={{marginBottom: 10}}>
                    <Ionicons name="arrow-back" size={28} color="#2c3e50" />
                </TouchableOpacity>
                <Text style={styles.title}>Đội ngũ Chuyên gia</Text>
                <Text style={styles.subtitle}>Chọn chuyên gia để bắt đầu kế hoạch chuyên nghiệp</Text>
            </View>

            <FlatList
                data={experts}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => {
                    const isSelected = currentExpertId === item.id;
                    // Kiểm tra xem người dùng đã chọn một chuyên gia bất kỳ chưa
                    const hasSelectedAny = currentExpertId !== null;

                    return (
                        <View style={[
                            styles.card, 
                            isSelected && styles.activeCard,
                            (hasSelectedAny && !isSelected) && styles.disabledCard // Làm mờ các card khác
                        ]}>
                            <View style={styles.info}>
                                <View style={[styles.avatar, (hasSelectedAny && !isSelected) && {backgroundColor: '#bdc3c7'}]}>
                                    <Text style={styles.avatarText}>{item.username[0].toUpperCase()}</Text>
                                </View>
                                <View style={{ marginLeft: 15, flex: 1 }}>
                                    <Text style={[styles.name, (hasSelectedAny && !isSelected) && {color: '#bdc3c7'}]}>BS. {item.username}</Text>
                                    <Text style={[
                                        styles.status, 
                                        isSelected ? {color: '#2ecc71', fontWeight: 'bold'} : (hasSelectedAny ? {color: '#bdc3c7'} : {})
                                    ]}>
                                        {isSelected ? "✅ Đang hướng dẫn bạn" : "Sẵn sàng hỗ trợ"}
                                    </Text>
                                </View>
                            </View>
                            
                            <TouchableOpacity
                                style={[
                                    styles.btn, 
                                    isSelected ? styles.btnCancel : styles.btnSelect,
                                    (hasSelectedAny && !isSelected) && styles.btnDisabled // Đổi màu nút bị khóa
                                ]}
                                onPress={() => handleAction(item.id, isSelected)}
                                // Khóa nút CHỌN nếu đã có HLV khác, chỉ cho phép nhấn nút HỦY của HLV hiện tại
                                disabled={hasSelectedAny && !isSelected} 
                            >
                                <Text style={styles.btnText}>{isSelected ? "HỦY" : "CHỌN"}</Text>
                            </TouchableOpacity>
                        </View>
                    );
                }}
                ListEmptyComponent={<Text style={styles.emptyText}>Chưa có chuyên gia nào online.</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 50 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { marginBottom: 25 },
    title: { fontSize: 26, fontWeight: 'bold', color: '#2c3e50' },
    subtitle: { fontSize: 14, color: '#7f8c8d', marginTop: 5 },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 12, elevation: 3 },
    activeCard: { borderColor: '#2ecc71', borderWidth: 1.5 },
    disabledCard: { opacity: 0.6 }, 
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#2ecc71', justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
    info: { flex: 1 },
    name: { fontSize: 17, fontWeight: 'bold' },
    status: { fontSize: 13, color: '#7f8c8d', marginTop: 3 },
    btn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, minWidth: 70, alignItems: 'center' },
    btnSelect: { backgroundColor: '#2ecc71' },
    btnCancel: { backgroundColor: '#e74c3c' },
    btnDisabled: { backgroundColor: '#bdc3c7' },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
    emptyText: { textAlign: 'center', marginTop: 40, color: '#95a5a6' }
});