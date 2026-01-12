import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = 'http://192.168.1.62:8000';
const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('userToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const healthApi = {
    login: async (username, password) => {
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('username', username);
        params.append('password', password);
        params.append('client_id', 'OsFZtQFZsGpE7LSeoKMQHVEBwXXwGnZ1DuEOAtfl');
        params.append('client_secret', '4f3Nh9q2BiQBwr9Jd5rTGKGRmJIswUO2pXL9zJE3LONj9Xhx8iyl4bVwVnd7ewjeHTxP2It9tzhyBK0iL7cGIxJrtrtavV0sz7GSBgsMH0PGskRRpVV6Pphvblj0x5C7');
        return api.post('/o/token/', params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });
    },

    register: (userData) => api.post('/user/', userData),
    getCurrentUser: () => api.get('/user/current-user/'),
    getExperts: () => api.get('/user/experts/'),
    selectExpert: (expertId) => api.post(`/user/select-coach/`, { coach_id: expertId }),
    getMyStudents: () => api.get('/user/my-students/'),
    getProfile: () => api.get('/profile/'),
    getStudentProfile: (studentId) => api.get(`/profile/?student_id=${studentId}`),
    saveDailyMetrics: (data) => api.post('/healthstats/', data),
    getWeeklyStats: (studentId = null) => {
        const url = studentId ? `/healthstats/weekly-stats/?student_id=${studentId}` : '/healthstats/weekly-stats/';
        return api.get(url);
    },
    getYearlyStats: (studentId = null) => {
        const url = studentId ? `/healthstats/yearly-stats/?student_id=${studentId}` : '/healthstats/yearly-stats/';
        return api.get(url);
    },
    getStudentStats: (studentId) => api.get(`/healthstats/?student_id=${studentId}`),
    getReminders: () => api.get('/reminder/'),
    createReminder: (data) => api.post('/reminder/', data),
    deleteReminder: (id) => api.delete(`/reminder/${id}/`),
    getPlans: () => api.get('/workoutplan/'),
    getSessions: (planId) => api.get(`/workoutplan/${planId}/sessions/`),
    createStudentPlan: (data) => api.post('/workoutplan/', data),
};

export default api;