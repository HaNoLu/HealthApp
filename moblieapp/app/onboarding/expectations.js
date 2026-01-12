import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { healthApi } from '../../services/api';

export default function ExpectationsScreen() {
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState('');
  const router = useRouter(); 

  const handleCreate = async () => {
    if (!age.trim() || !weight.trim() || !height.trim() || !goal.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ các thông tin!");
      return;
    }

    try {
      const profileData = {
        age: parseInt(age, 10),
        weight: parseFloat(weight.replace(',', '.')), 
        height: parseFloat(height.replace(',', '.')),
        goal: goal.trim()
      };

      await healthApi.updateProfile(profileData);
      
      Alert.alert("Thành công", "Hồ sơ sức khỏe đã được tạo.", [
        { 
          text: "OK", 
          onPress: () => router.replace('/(tabs)/main') 
        }
      ]);
    } catch (error) {
      console.error("Lỗi:", error.response?.data);
      Alert.alert("Lỗi Server", "Không thể lưu thông tin.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Thông tin sức khỏe</Text>
      <TextInput placeholder="Tuổi" keyboardType="numeric" style={styles.input} onChangeText={setAge} />
      <TextInput placeholder="Cân nặng (kg)" keyboardType="numeric" style={styles.input} onChangeText={setWeight} />
      <TextInput placeholder="Chiều cao (cm)" keyboardType="numeric" style={styles.input} onChangeText={setHeight} />
      <TextInput placeholder="Mục tiêu" style={styles.input} onChangeText={setGoal} />
      <TouchableOpacity style={styles.button} onPress={handleCreate}>
        <Text style={styles.buttonText}>HOÀN TẤT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  input: { borderBottomWidth: 1, borderColor: '#ccc', marginBottom: 20, padding: 10 },
  button: { backgroundColor: '#2ecc71', padding: 15, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});