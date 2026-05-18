import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PinInput } from '../components/PinInput';
import { hasPin, setPin, verifyPin } from '../lib/auth';

export default function LoginScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isNewPin, setIsNewPin] = useState(false);

  useEffect(() => {
    checkPinStatus();
  }, []);

  const checkPinStatus = async () => {
    const pinExists = await hasPin();
    setIsNewPin(!pinExists);
    setIsLoading(false);
  };

  const handlePinSubmit = async (pin: string) => {
    setIsLoading(true);

    try {
      if (isNewPin) {
        await setPin(pin);
      } else {
        const isValid = await verifyPin(pin);
        if (!isValid) {
          alert('PIN incorrecto');
          setIsLoading(false);
          return;
        }
      }

      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error with PIN:', error);
      alert('Error al procesar el PIN');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <PinInput
            title={
              isNewPin
                ? 'Crear PIN de 4 dígitos'
                : 'Ingresa tu PIN'
            }
            onPinSubmit={handlePinSubmit}
            isNewPin={isNewPin}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
