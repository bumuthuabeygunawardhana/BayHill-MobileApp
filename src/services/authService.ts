import API from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LoginRequest,
  RegisterRequest,
  VerifyOtpRequest,
  GoogleLoginRequest,
  AuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  User,
} from '../types/auth';

export const authService = {
  // Email/Password Login
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await API.post('/auth/login', credentials);
    if (response.data.token) {
      await AsyncStorage.setItem('token', response.data.token);
      if (response.data.user) {
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  // Register User (Send OTP)
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await API.post('/auth/signup', userData);
    return response.data;
  },

  // Verify OTP
  async verifyOtp(otpData: VerifyOtpRequest): Promise<AuthResponse> {
    const response = await API.post('/auth/verify-otp', otpData);
    if (response.data.token) {
      await AsyncStorage.setItem('token', response.data.token);
      if (response.data.user) {
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  // Google Login
  async googleLogin(googleData: GoogleLoginRequest): Promise<AuthResponse> {
    const response = await API.post('/auth/google/login', googleData);
    if (response.data.token) {
      await AsyncStorage.setItem('token', response.data.token);
      if (response.data.user) {
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  // Forgot Password
  async forgotPassword(email: ForgotPasswordRequest): Promise<AuthResponse> {
    const response = await API.post('/auth/forgot-password', email);
    return response.data;
  },

  // Reset Password
  async resetPassword(token: string, passwordData: ResetPasswordRequest): Promise<AuthResponse> {
    const response = await API.put(`/auth/reset-password/${token}`, passwordData);
    return response.data;
  },

  // Logout
  async logout(): Promise<void> {
    await AsyncStorage.multiRemove(['token', 'user']);
  },

  // Get stored user data
  async getStoredUser(): Promise<User | null> {
    try {
      const userString = await AsyncStorage.getItem('user');
      return userString ? JSON.parse(userString) : null;
    } catch {
      return null;
    }
  },

  // Check if user is logged in
  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem('token');
    return !!token;
  },
};