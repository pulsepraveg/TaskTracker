import axios from "axios";

// const URI = "http://192.168.0.216:8000/api";
//  const URI = "http://192.168.0.194:8000/api";
// const URI = "http://192.168.0.158:8000/api";
// const URI = "http://192.168.1.4:8000/api";
const URI = "http://192.168.64.17:8000/api";
// const URI = "http://10.89.28.204:8000/api";

const axiosInstance = axios.create({
    baseURL: URI,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add access token to each request if available
axiosInstance.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem('access_token');
        if (accessToken) {
            config.headers['Authorization'] = `Bearer ${accessToken}`;
        }
        
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle expired access tokens
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and not already retried
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                const response = await axios.post(`${URI}/token/refresh/`, {
                    refresh: refreshToken
                });

                const newAccessToken = response.data.access;
                localStorage.setItem('access_token', newAccessToken);

                // Retry original request with new access token
                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                return axiosInstance(originalRequest);
            } catch (refreshError) {
                console.error("Refresh token failed", refreshError);
                // Optionally redirect to login or clear tokens
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/'; // Redirect to login
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
