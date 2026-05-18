import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { DocumentCard } from '../../components/DocumentCard';
import { getAllDocuments, getDocumentsByType } from '../../lib/database';
import { getExpiryAlerts } from '../../lib/notifications';
import { Document, DocumentType } from '../../types/document';

const DOCUMENT_TYPES: DocumentType[] = [
  'cedula',
  'pasaporte',
  'licencia',
  'otro',
];

const TYPE_LABELS: { [key in DocumentType]: string } = {
  cedula: 'Cédula',
  pasaporte: 'Pasaporte',
  licencia: 'Licencia',
  otro: 'Otro',
};

export default function DocumentsScreen() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [alerts, setAlerts] = useState<Document[]>([]);
  const [selectedType, setSelectedType] = useState<DocumentType | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadDocuments();
    }, [selectedType])
  );

  const loadDocuments = async () => {
    setIsLoading(true);
    try {
      const allDocs = await getAllDocuments();
      setAlerts(getExpiryAlerts(allDocs));

      let docs: Document[];
      if (selectedType === 'all') {
        docs = allDocs;
      } else {
        docs = await getDocumentsByType(selectedType);
      }
      setDocuments(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentPress = (id: number) => {
    router.push(`/document/${id}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            selectedType === 'all' && styles.activeChip,
          ]}
          onPress={() => setSelectedType('all')}
        >
          <Text
            style={[
              styles.filterText,
              selectedType === 'all' && styles.activeText,
            ]}
          >
            Todos
          </Text>
        </TouchableOpacity>

        {DOCUMENT_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterChip,
              selectedType === type && styles.activeChip,
            ]}
            onPress={() => setSelectedType(type)}
          >
            <Text
              style={[
                styles.filterText,
                selectedType === type && styles.activeText,
              ]}
            >
              {TYPE_LABELS[type]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {alerts.length > 0 && (
        <View style={styles.alertBanner}>
          <Text style={styles.alertText}>
            {alerts.length === 1
              ? `1 documento vencido o por vencer`
              : `${alerts.length} documentos vencidos o por vencer`}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : documents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No hay documentos guardados
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/(tabs)/scan')}
          >
            <Text style={styles.addButtonText}>Escanear Documento</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <DocumentCard
              document={item}
              onPress={() => handleDocumentPress(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(tabs)/scan')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterScroll: {
    maxHeight: 60,
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
    backgroundColor: 'white',
  },
  filterContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  activeChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  activeText: {
    color: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingVertical: 12,
    paddingBottom: 80,
  },
  alertBanner: {
    backgroundColor: '#fff3cd',
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  alertText: {
    color: '#856404',
    fontSize: 13,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    fontSize: 28,
    color: 'white',
    fontWeight: '300',
  },
});
