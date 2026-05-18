export type DocumentType = 'cedula' | 'pasaporte' | 'licencia' | 'otro';

export interface Document {
  id: number;
  type: DocumentType;
  full_name: string;
  doc_number: string;
  issue_date: string;
  expiry_date: string;
  notes: string;
  image_path: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentInput {
  type: DocumentType;
  full_name: string;
  doc_number: string;
  issue_date: string;
  expiry_date: string;
  notes: string;
  image_path: string;
}
