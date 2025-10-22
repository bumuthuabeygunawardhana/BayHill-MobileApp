import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import LoginScreen from '@/src/screens/LoginScreen';
import SignupScreen from '@/src/screens/SignupScreen';
import OtpVerificationScreen from '@/src/screens/OtpVerificationScreen';
import ForgotPasswordScreen from '@/src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from '@/src/screens/ResetPasswordScreen';

type AuthScreen = 'login' | 'signup' | 'otp' | 'forgot-password' | 'reset-password';

function AuthWrapper() {
  const { isAuthenticated, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>('login');
  const [otpEmail, setOtpEmail] = useState('');
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    if (!loading && isAuthenticated) {
      setCurrentScreen('login'); // Reset to login when authenticated
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D4A574" />
      </View>
    );
  }

  if (!isAuthenticated) {
    switch (currentScreen) {
      case 'signup':
        return (
          <SignupScreen
            onNavigateToLogin={() => setCurrentScreen('login')}
            onSignupSuccess={(email) => {
              setOtpEmail(email);
              setCurrentScreen('otp');
            }}
          />
        );
      
      case 'otp':
        return (
          <OtpVerificationScreen
            email={otpEmail}
            onVerificationSuccess={() => setCurrentScreen('login')}
            onBackToSignup={() => setCurrentScreen('signup')}
          />
        );
      
      case 'forgot-password':
        return (
          <ForgotPasswordScreen
            onBackToLogin={() => setCurrentScreen('login')}
          />
        );
      
      case 'reset-password':
        return (
          <ResetPasswordScreen
            token={resetToken}
            onResetSuccess={() => setCurrentScreen('login')}
            onBackToLogin={() => setCurrentScreen('login')}
          />
        );
      
      default: // 'login'
        return (
          <LoginScreen
            onLoginSuccess={() => {
              // Authentication context will handle the state change
            }}
            onNavigateToSignup={() => setCurrentScreen('signup')}
            onNavigateToForgotPassword={() => setCurrentScreen('forgot-password')}
          />
        );
    }
  }

  // After successful authentication, show main app
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="home" />
      <Stack.Screen name="profile" />
      {/* Add more authenticated screens here */}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthWrapper />
      <StatusBar style="light" />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#A8A8A8',
  },
});
