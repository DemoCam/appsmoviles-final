import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Text,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getDocumentById, deleteDocument } from '../../lib/database';
import { exportToPDF } from '../../lib/pdf';
import { getDaysUntilExpiry } from '../../lib/notifications';
import { Document } from '../../types/document';

const TYPE_LABELS: { [key: string]: string } = {
  cedula: 'Cédula',
  pasaporte: 'Pasaporte',
  licencia: 'Licencia de Conducción',
  otro: 'Otro Documento',
};

export default function DocumentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadDocument();
  }, [id]);

  const loadDocument = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const doc = await getDocumentById(parseInt(id));
      setDocument(doc);
    } catch (error) {
      console.error('Error loading document:', error);
      Alert.alert('Error', 'No se pudo cargar el documento');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!document) return;

    setIsExporting(true);
    try {
      const success = await exportToPDF(document);
      if (success) {
        Alert.alert('Éxito', 'PDF exportado correctamente');
      } else {
        Alert.alert('Error', 'No se pudo exportar el PDF');
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
      Alert.alert('Error', 'Error al exportar el PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Estás seguro que deseas eliminar este documento?',
      [
        {
          text: 'Cancelar',
          onPress: () => {},
        },
        {
          text: 'Eliminar',
          onPress: async () => {
            setIsDeleting(true);
            try {
              if (document) {
                await deleteDocument(document.id);
                Alert.alert('Éxito', 'Documento eliminado', [
                  {
                    text: 'OK',
                    onPress: () => router.replace('/(tabs)'),
                  },
                ]);
              }
            } catch (error) {
              console.error('Error deleting document:', error);
              Alert.alert('Error', 'No se pudo eliminar el documento');
            } finally {
              setIsDeleting(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  if (!document) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Documento no encontrado</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isExpired =
    document.expiry_date &&
    new Date(document.expiry_date) < new Date();

  const daysLeft = document.expiry_date
    ? getDaysUntilExpiry(document.expiry_date)
    : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageSection}>
          <Image
            source={{ uri: `file://${document.image_path}` }}
            style={styles.image}
          />
          <View style={[styles.typeBadge, isExpired && styles.expiredBadge]}>
            <Text style={styles.badgeText}>
              {TYPE_LABELS[document.type]}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.name}>{document.full_name}</Text>

          {isExpired && (
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>Documento vencido</Text>
            </View>
          )}
          {!isExpired && daysLeft !== null && daysLeft <= 30 && (
            <View style={[styles.warningBox, styles.soonBox]}>
              <Text style={styles.soonText}>
                Vence en {daysLeft} {daysLeft === 1 ? 'día' : 'días'}
              </Text>
            </View>
          )}

          <View style={styles.fieldsContainer}>
            {document.doc_number && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Número de Documento</Text>
                <Text style={styles.fieldValue}>{document.doc_number}</Text>
              </View>
            )}

            <View style={styles.row}>
              {document.issue_date && (
                <View style={[styles.field, styles.halfField]}>
                  <Text style={styles.fieldLabel}>Fecha Expedición</Text>
                  <Text style={styles.fieldValue}>
                    {new Date(document.issue_date).toLocaleDateString(
                      'es-ES'
                    )}
                  </Text>
                </View>
              )}

              {document.expiry_date && (
                <View style={[styles.field, styles.halfField]}>
                  <Text style={styles.fieldLabel}>Vencimiento</Text>
                  <Text
                    style={[
                      styles.fieldValue,
                      isExpired && styles.expiredText,
                    ]}
                  >
                    {new Date(document.expiry_date).toLocaleDateString(
                      'es-ES'
                    )}
                  </Text>
                </View>
              )}
            </View>

            {document.notes && (
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Notas</Text>
                <Text style={styles.fieldValue}>{document.notes}</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Guardado</Text>
              <Text style={styles.fieldValue}>
                {new Date(document.created_at).toLocaleDateString('es-ES')} a
                las{' '}
                {new Date(document.created_at).toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.pdfButton}
            onPress={handleExportPDF}
            disabled={isExporting}
          >
            {isExporting ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.pdfButtonText}>Exportar PDF</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.deleteButtonText}>Eliminar</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  imageSection: {
    position: 'relative',
    height: 300,
    backgroundColor: '#e0e0e0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#007AFF',
  },
  expiredBadge: {
    backgroundColor: '#d32f2f',
  },
  badgeText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    borderLeftColor: '#ff9800',
    borderLeftWidth: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 4,
    marginBottom: 16,
  },
  soonBox: {
    backgroundColor: '#e8f4fd',
    borderLeftColor: '#2196F3',
  },
  soonText: {
    color: '#1565C0',
    fontSize: 14,
    fontWeight: '500',
  },
  warningText: {
    color: '#856404',
    fontSize: 14,
    fontWeight: '500',
  },
  fieldsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  field: {
    marginBottom: 16,
  },
  halfField: {
    width: '48%',
    marginBottom: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  expiredText: {
    color: '#d32f2f',
  },
  buttons: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 12,
  },
  pdfButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#d32f2f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
