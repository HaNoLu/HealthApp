import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { healthApi } from '../services/api'; 

export default function DailyMetrics() {
  const [water, setWater] = useState(0);
  const [steps, setSteps] = useState('');
  const [heart, setHeart] = useState('');
  const router = useRouter();

  const handleSave = async () => {
    if (!steps || !heart) {
        Alert.alert("Lỗi", "Vui lòng nhập đầy đủ Số bước và Nhịp tim");
        return;
    }

    const heartValue = parseInt(heart);

    try {
      const payload = {
        water_intake: water,    
        steps: parseInt(steps),
        heart_rate: heartValue,
        date: new Date().toISOString().split('T')[0] 
      };

      const response = await healthApi.saveDailyMetrics(payload);

      if (response.status === 201 || response.status === 200) {
        // Lấy trạng thái nhịp tim từ Backend trả về
        const hrStatus = response.data.heart_rate_status;

        if (hrStatus === 'high' || hrStatus === 'low') {
          // Hiển thị cảnh báo đặc biệt nếu nhịp tim bất thường
          Alert.alert(
            "⚠️ CẢNH BÁO SỨC KHỎE",
            `Dữ liệu đã lưu, nhưng nhịp tim của bạn (${heartValue} BPM) đang ở mức ${hrStatus === 'high' ? 'CAO' : 'THẤP'}. Bạn nên nghỉ ngơi hoặc tham khảo ý kiến bác sĩ.`,
            [{ text: "Đã hiểu", onPress: () => router.back() }]
          );
        } else {
          Alert.alert("Thành công", "Dữ liệu đã được lưu lên máy chủ!");
          router.back();
        }
      }
    } catch (error) {
      console.error("Lỗi Axios:", error.response?.data || error.message);
      Alert.alert("Lỗi", "Không thể lưu dữ liệu. Kiểm tra lại kết nối!");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Nhập chỉ số sức khỏe</Text>
      
      {/* Lượng nước */}
      <View style={styles.inputCard}>
        <Text style={styles.label}>Lượng nước: {water} ml</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity onPress={() => setWater(water + 250)} style={styles.plusBtn}>
            <Text style={{color: '#3498db'}}>+250ml</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setWater(0)} style={[styles.plusBtn, {borderColor: 'red'}]}>
            <Text style={{color: 'red'}}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Số bước chân */}
      <View style={styles.inputCard}>
        <Text style={styles.label}>Số bước chân</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ví dụ: 6000" 
          keyboardType="numeric" 
          value={steps} 
          onChangeText={setSteps} 
        />
      </View>

      {/* Nhịp tim kèm ghi chú cảnh báo nhanh */}
      <View style={styles.inputCard}>
        <Text style={styles.label}>Nhịp tim (BPM)</Text>
        <TextInput 
          style={[styles.input, heart && (parseInt(heart) > 100 || parseInt(heart) < 60) ? styles.inputWarning : null]} 
          placeholder="Ví dụ: 75" 
          keyboardType="numeric" 
          value={heart} 
          onChangeText={setHeart} 
        />
        {heart && (parseInt(heart) > 100 || parseInt(heart) < 60) && (
          <Text style={styles.warningText}>⚠️ Nhịp tim ngoài ngưỡng bình thường (60-100)</Text>
        )}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>LƯU VÀO HỆ THỐNG</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f6fa' },
  title: { fontSize: 22, fontWeight: 'bold', marginTop: 40, marginBottom: 20 },
  inputCard: { backgroundColor: '#fff', padding: 20, borderRadius: 15, marginBottom: 15, elevation: 2 },
  label: { fontWeight: '600', marginBottom: 10, color: '#2c3e50' },
  input: { borderBottomWidth: 1, borderColor: '#ddd', fontSize: 18, paddingVertical: 5 },
  inputWarning: { borderColor: '#e74c3c', color: '#e74c3c' },
  warningText: { color: '#e74c3c', fontSize: 12, marginTop: 5, fontWeight: '500' },
  btnRow: { flexDirection: 'row', gap: 10 },
  plusBtn: { borderWidth: 1, borderColor: '#3498db', padding: 10, borderRadius: 8 },
  saveBtn: { backgroundColor: '#2ecc71', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 20, marginBottom: 40 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});