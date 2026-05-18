import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Text,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { DatePickerField } from '../../components/DatePickerField';
import { insertDocument } from '../../lib/database';
import { DocumentType } from '../../types/document';

const DOCUMENT_TYPES: { label: string; value: DocumentType }[] = [
  { label: 'Cédula', value: 'cedula' },
  { label: 'Pasaporte', value: 'pasaporte' },
  { label: 'Licencia de Conducción', value: 'licencia' },
  { label: 'Otro Documento', value: 'otro' },
];

export default function NewDocumentScreen() {
  const router = useRouter();
  const { imagePath } = useLocalSearchParams<{ imagePath: string }>();

  const [documentType, setDocumentType] = useState<DocumentType>('otro');
  const [fullName, setFullName] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    if (!imagePath) {
      Alert.alert('Error', 'No hay imagen disponible');
      return;
    }

    setIsSaving(true);
    try {
      const docId = await insertDocument({
        type: documentType,
        full_name: fullName,
        doc_number: docNumber,
        issue_date: issueDate,
        expiry_date: expiryDate,
        notes: notes,
        image_path: imagePath,
      });

      if (docId !== null) {
        Alert.alert('Éxito', 'Documento guardado correctamente', [
          {
            text: 'Ver',
            onPress: () => router.replace(`/document/${docId}`),
          },
          {
            text: 'Ir a lista',
            onPress: () => router.replace('/(tabs)'),
          },
        ]);
      } else {
        Alert.alert('Error', 'No se pudo guardar el documento');
      }
    } catch (error: any) {
      console.error('Error saving document:', error);
      Alert.alert('Error', 'Error al guardar el documento');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {imagePath && (
          <View style={styles.imageSection}>
            <Image
              source={{ uri: `file://${imagePath}` }}
              style={styles.image}
            />
            <TouchableOpacity
              style={styles.changeImageButton}
              onPress={() => router.back()}
            >
              <Text style={styles.changeImageText}>Cambiar Foto</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Tipo de Documento *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={documentType}
                onValueChange={setDocumentType}
                style={styles.picker}
              >
                {DOCUMENT_TYPES.map((type) => (
                  <Picker.Item
                    key={type.value}
                    label={type.label}
                    value={type.value}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Nombre Completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Juan Pérez García"
              value={fullName}
              onChangeText={setFullName}
              placeholderTextColor="#ccc"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Número de Documento</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: 1023456789"
              value={docNumber}
              onChangeText={setDocNumber}
              placeholderTextColor="#ccc"
              keyboardType="numeric"
            />
          </View>

          <DatePickerField
            label="Fecha Expedición"
            value={issueDate}
            onChange={setIssueDate}
          />

          <DatePickerField
            label="Fecha Vencimiento"
            value={expiryDate}
            onChange={setExpiryDate}
          />

          <View style={styles.formGroup}>
            <Text style={styles.label}>Notas</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Observaciones adicionales"
              value={notes}
              onChangeText={setNotes}
              placeholderTextColor="#ccc"
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={isSaving}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.saveButtonText}>Guardar Documento</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  imageSection: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#e0e0e0',
  },
  changeImageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  changeImageText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  form: {
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'white',
  },
  picker: {
    height: 50,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    backgroundColor: 'white',
    color: '#333',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  buttons: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
