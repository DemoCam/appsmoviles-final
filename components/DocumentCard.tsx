import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Document, DocumentType } from '../types/document';

interface DocumentCardProps {
  document: Document;
  onPress: () => void;
}

const getTypeLabel = (type: DocumentType): string => {
  const labels: { [key in DocumentType]: string } = {
    cedula: 'Cédula',
    pasaporte: 'Pasaporte',
    licencia: 'Licencia',
    otro: 'Otro',
  };
  return labels[type];
};

const getTypeColor = (type: DocumentType): string => {
  const colors: { [key in DocumentType]: string } = {
    cedula: '#4CAF50',
    pasaporte: '#2196F3',
    licencia: '#FF9800',
    otro: '#9C27B0',
  };
  return colors[type];
};

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onPress,
}) => {
  const typeLabel = getTypeLabel(document.type);
  const typeColor = getTypeColor(document.type);
  const createdDate = new Date(document.created_at).toLocaleDateString('es-ES');

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {document.image_path && (
          <Image
            source={{ uri: `file://${document.image_path}` }}
            style={styles.image}
          />
        )}
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: typeColor },
          ]}
        >
          <Text style={styles.typeLabel}>{typeLabel}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {document.full_name}
        </Text>
        <Text style={styles.docNumber} numberOfLines={1}>
          {document.doc_number}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.date}>{createdDate}</Text>
          {document.expiry_date && (
            <Text
              style={[
                styles.expiry,
                isExpired(document.expiry_date) && styles.expiredText,
              ]}
            >
              {isExpired(document.expiry_date) ? 'Vencido' : 'Activo'}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const isExpired = (expiryDate: string): boolean => {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  return expiry < new Date();
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 12,
    marginHorizontal: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  imageContainer: {
    position: 'relative',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  typeLabel: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  docNumber: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  expiry: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  expiredText: {
    color: '#d32f2f',
  },
});
