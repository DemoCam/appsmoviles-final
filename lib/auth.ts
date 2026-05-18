import AsyncStorage from '@react-native-async-storage/async-storage';

const PIN_KEY = '@document_app_pin';

export const setPin = async (pin: string): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(PIN_KEY, pin);
    return true;
  } catch (error) {
    console.error('Error setting PIN:', error);
    return false;
  }
};

export const verifyPin = async (pin: string): Promise<boolean> => {
  try {
    const storedPin = await AsyncStorage.getItem(PIN_KEY);
    return storedPin === pin;
  } catch (error) {
    console.error('Error verifying PIN:', error);
    return false;
  }
};

export const hasPin = async (): Promise<boolean> => {
  try {
    const pin = await AsyncStorage.getItem(PIN_KEY);
    return pin !== null;
  } catch (error) {
    console.error('Error checking PIN:', error);
    return false;
  }
};

export const clearPin = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(PIN_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing PIN:', error);
    return false;
  }
};
