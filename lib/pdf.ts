import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Document } from '../types/document';
import { File, Paths } from 'expo-file-system/next';

export const exportToPDF = async (doc: Document): Promise<boolean> => {
  try {
    let imageBase64 = '';
    if (doc.image_path) {
      const base64 = await FileSystem.readAsStringAsync(doc.image_path, {
        encoding: FileSystem.EncodingType.Base64,
      });
      imageBase64 = `data:image/jpeg;base64,${base64}`;
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { background: #fff; }
            img {
              width: 100%;
              height: auto;
              display: block;
            }
          </style>
        </head>
        <body>
          ${imageBase64
            ? `<img src="${imageBase64}" alt="Documento" />`
            : '<p style="padding:20px;color:#999">Sin imagen</p>'
          }
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });

    const filename = `Documento_${doc.full_name.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    const destFile = new File(Paths.document, filename);
    const srcFile = new File(uri);
    srcFile.move(destFile);

    await Sharing.shareAsync(destFile.uri);
    return true;
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    return false;
  }
};
