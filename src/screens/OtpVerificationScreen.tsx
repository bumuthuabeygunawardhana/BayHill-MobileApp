import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { authService } from '../services/authService';

interface OtpVerificationScreenProps {
  email: string;
  onVerificationSuccess: () => void;
  onBackToSignup: () => void;
}

export default function OtpVerificationScreen({
  email,
  onVerificationSuccess,
  onBackToSignup,
}: OtpVerificationScreenProps) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }

    if (otp.length !== 6) {
      Alert.alert('Error', 'OTP must be 6 digits');
      return;
    }

    setLoading(true);
    try {
      await authService.verifyOtp({
        email,
        otp: otp.trim(),
      });

      Alert.alert(
        'Success!',
        'Email verified successfully. You can now login.',
        [
          {
            text: 'Continue',
            onPress: onVerificationSuccess,
          },
        ]
      );
    } catch (error: any) {
      console.error('OTP verification error:', error);
      Alert.alert(
        'Verification Failed',
        error.response?.data?.message || error.message || 'Invalid or expired OTP'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    try {
      // Resend OTP by calling register again with same email
      await authService.register({
        name: '', // Backend will use existing name
        email,
        password: '', // Backend will use existing password
      });

      Alert.alert('Success', 'New OTP sent to your email');
      setTimer(300); // Reset timer
      setCanResend(false);
      setOtp(''); // Clear current OTP
    } catch (error: any) {
      console.error('Resend OTP error:', error);
      Alert.alert(
        'Resend Failed',
        error.response?.data?.message || error.message || 'Failed to resend OTP'
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" backgroundColor="#A8A8A8" />
      
      {/* Logo */}
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>Aby</Text>
        </View>
      </View>

      {/* Title */}
      <Text style={styles.title}>Verify your email</Text>
      
      {/* Subtitle */}
      <Text style={styles.subtitle}>
        We've sent a 6-digit code to{'\n'}
        <Text style={styles.emailText}>{email}</Text>
      </Text>

      {/* OTP Input */}
      <View style={styles.otpContainer}>
        <TextInput
          style={styles.otpInput}
          placeholder="Enter 6-digit code"
          placeholderTextColor="#999"
          value={otp}
          onChangeText={setOtp}
          keyboardType="numeric"
          maxLength={6}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Timer */}
      {!canResend && (
        <Text style={styles.timerText}>
          Code expires in {formatTime(timer)}
        </Text>
      )}

      {/* Verify Button */}
      <TouchableOpacity
        style={[styles.verifyButton, loading && styles.buttonDisabled]}
        onPress={handleVerifyOtp}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.verifyButtonText}>Verify</Text>
        )}
      </TouchableOpacity>

      {/* Resend OTP */}
      <View style={styles.resendContainer}>
        <Text style={styles.resendText}>Didn't receive the code? </Text>
        <TouchableOpacity
          onPress={handleResendOtp}
          disabled={!canResend || resendLoading}
        >
          <Text style={[
            styles.resendLink,
            (!canResend || resendLoading) && styles.resendDisabled
          ]}>
            {resendLoading ? 'Sending...' : 'Resend'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Back to Signup */}
      <TouchableOpacity style={styles.backButton} onPress={onBackToSignup}>
        <Text style={styles.backButtonText}>← Back to Signup</Text>
      </TouchableOpacity>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#A8A8A8',
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4A574',
  },
  logoText: {
    color: '#D4A574',
    fontSize: 24,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  emailText: {
    color: '#D4A574',
    fontWeight: 'bold',
  },
  otpContainer: {
    marginBottom: 20,
  },
  otpInput: {
    backgroundColor: '#5A5A5A',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 18,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#666',
    textAlign: 'center',
    letterSpacing: 4,
  },
  timerText: {
    color: '#D4A574',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  verifyButton: {
    backgroundColor: '#D4A574',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  resendText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  resendLink: {
    color: '#D4A574',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendDisabled: {
    color: '#999',
  },
  backButton: {
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});