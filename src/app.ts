import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import logger from './utils/logger';
import config from './config';
import { emailService } from './services/email.service';
import { mindeeService } from './services/mindee.service';

const app = express();

// Middleware untuk security
app.use(helmet());
app.use(cors());

// Middleware untuk logging
app.use(morgan('combined'));

// Middleware untuk parse JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route sederhana untuk test
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Bridge service is running!' 
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📊 Health check: http://localhost:${PORT}/health`);
  logger.info(`✉️ Test Email check: http://localhost:${PORT}/test-email`);
  logger.info(`👁️‍🗨️ Test Ocr check: http://localhost:${PORT}/test-ocr`);
});

export default app;

// Route untuk test email
app.get('/test-email', async (req, res) => {
  try {
    const result = await emailService.sendSuccessEmail(
      'test@example.com',
      'test-receipt.pdf',
      'Toko ABC',
      150000
    );
    
    res.json({ 
      success: true,
      message: 'Email sent! Check console for preview URL'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send email' });
  }
});
// Route untuk test OCR

app.get('/test-ocr', async (req, res) => {

try {

const result = await mindeeService.processDocument('test-receipt.png');

res.json(result);

} catch (error: any) {

res.status(500).json({ error: error.message });

}

});