import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import config from '../config';
import logger from '../utils/logger';

class MindeeService {
  private apiKey: string;

  constructor() {
    this.apiKey = config.mindee.apiKey;
    if (!this.apiKey) {
      logger.warn('MINDEE_API_KEY is not set in the .env file!');
    }
  }

  async processDocument(filePath: string) {
    try {
      // --- BAGIAN DEBUGGING ---
      // Langkah 1: Cek apakah file path-nya ada dan ukurannya tidak nol.
      logger.info(`Mencoba memproses dokumen dari path: ${filePath}`);
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found at path: ${filePath}`);
      }
      const stats = fs.statSync(filePath);
      logger.info(`File ditemukan. Ukuran: ${stats.size} bytes.`);
      if (stats.size === 0) {
        throw new Error('File is empty (0 bytes). Cannot process.');
      }
      // --- AKHIR BAGIAN DEBUGGING ---

      const formData = new FormData();
      formData.append('document', fs.createReadStream(filePath));

      logger.info('Mengirim request POST ke Mindee...');
      const response = await axios.post(
        'https://api.mindee.net/v1/products/mindee/invoices/v4/predict',
        formData,
        {
          headers: {
            'Authorization': `Token ${this.apiKey}`,
            ...formData.getHeaders(),
          },
          // INI PERBAIKAN UTAMA untuk mengatasi error 405 Method Not Allowed
          maxRedirects: 0,
        }
      );

      const prediction = response.data.document.inference.prediction;

      const result = {
        vendor: prediction.supplier_name?.value || 'Unknown',
        amount: prediction.total_amount?.value || 0,
        date: prediction.date?.value || new Date().toISOString().split('T')[0],
        confidence: this.calculateConfidence(prediction)
      };

      logger.info(`✅ OCR complete: ${result.vendor}, Rp${result.amount}`);
      return result;

    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        // Ini akan memberikan log error yang jauh lebih detail dari Axios
        logger.error('AXIOS OCR error:', {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data
        });
      } else {
        // Untuk error lain (misal file tidak ditemukan)
        logger.error('General OCR error:', error.message);
      }
      throw new Error('OCR processing failed');
    }
  }

  private calculateConfidence(prediction: any): number {
    const confidences = [
      prediction.supplier_name?.confidence,
      prediction.total_amount?.confidence,
      prediction.date?.confidence
    ].filter(c => c);

    if (confidences.length === 0) return 0.5;
    return confidences.reduce((a, b) => a + b, 0) / confidences.length;
  }
}

export const mindeeService = new MindeeService();