import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { CameraCapture } from '../../components/CameraCapture';

export default function ScanScreen() {
  const router = useRouter();
  const [isCameraActive, setIsCameraActive] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      setIsCameraActive(true);
    }, [])
  );

  const handleImageCapture = (imagePath: string) => {
    setIsCameraActive(false);
    router.push({
      pathname: '/document/new',
      params: { imagePath },
    });
  };

  const handleCancel = () => {
    router.back();
  };

  if (!isCameraActive) {
    return <View style={styles.container} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraCapture
        onImageCapture={handleImageCapture}
        onCancel={handleCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
