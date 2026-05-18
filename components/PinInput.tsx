import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';

interface PinInputProps {
  onPinSubmit: (pin: string) => void;
  title: string;
  isNewPin?: boolean;
}

export const PinInput: React.FC<PinInputProps> = ({
  onPinSubmit,
  title,
  isNewPin = false,
}) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = () => {
    if (pin.length !== 4) {
      Alert.alert('Error', 'El PIN debe tener 4 dígitos');
      return;
    }

    if (isNewPin) {
      if (!showConfirm) {
        setShowConfirm(true);
        return;
      }

      if (pin !== confirmPin) {
        Alert.alert('Error', 'Los PINes no coinciden');
        setConfirmPin('');
        return;
      }
    }

    onPinSubmit(pin);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <TextInput
        style={styles.input}
        placeholder="0000"
        placeholderTextColor="#ccc"
        maxLength={4}
        keyboardType="numeric"
        secureTextEntry
        value={pin}
        onChangeText={setPin}
      />

      {showConfirm && (
        <TextInput
          style={styles.input}
          placeholder="Confirmar PIN"
          placeholderTextColor="#ccc"
          maxLength={4}
          keyboardType="numeric"
          secureTextEntry
          value={confirmPin}
          onChangeText={setConfirmPin}
        />
      )}

      <TouchableOpacity
        style={[
          styles.button,
          (pin.length !== 4 ||
            (isNewPin && showConfirm && confirmPin.length !== 4)) &&
            styles.disabledButton,
        ]}
        onPress={handleSubmit}
        disabled={
          pin.length !== 4 ||
          (isNewPin && showConfirm && confirmPin.length !== 4)
        }
      >
        <Text style={styles.buttonText}>
          {isNewPin && showConfirm ? 'Confirmar' : 'Continuar'}
        </Text>
      </TouchableOpacity>

      {showConfirm && (
        <TouchableOpacity onPress={() => setShowConfirm(false)}>
          <Text style={styles.backText}>Volver</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 30,
    color: '#333',
  },
  input: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    fontSize: 32,
    textAlign: 'center',
    width: 150,
    marginBottom: 20,
    fontWeight: 'bold',
    letterSpacing: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  backText: {
    color: '#007AFF',
    fontSize: 14,
    marginTop: 15,
    fontWeight: '500',
  },
});
