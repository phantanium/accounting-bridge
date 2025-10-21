import nodemailer from 'nodemailer';
import config from '../config';
import logger from '../utils/logger';

class EmailService {
  private transporter: any;

  constructor() {
    // Untuk testing, kita pake ethereal (fake email)
    // Nanti ganti pake SendGrid
    this.setupTransporter();
  }

  async setupTransporter() {
    // Bikin fake account untuk testing
    const testAccount = await nodemailer.createTestAccount();
    
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  async sendSuccessEmail(to: string, filename: string, vendor: string, amount: number) {
    try {
      const info = await this.transporter.sendMail({
        from: 'test@accountinghelper.app',
        to: to,
        subject: '✓ Dokumen Berhasil Diproses',
        html: `
          <h2>Dokumen Berhasil!</h2>
          <p>File: ${filename}</p>
          <p>Vendor: ${vendor}</p>
          <p>Amount: Rp ${amount.toLocaleString('id-ID')}</p>
        `
      });

      logger.info(`✉️ Email sent: ${info.messageId}`);
      logger.info(`🔗 Preview: ${nodemailer.getTestMessageUrl(info)}`);
      
      return info;
    } catch (error) {
      logger.error('Email error:', error);
    }
  }

  async sendErrorEmail(to: string, message: string) {
    try {
      const info = await this.transporter.sendMail({
        from: 'test@accountinghelper.app',
        to: to,
        subject: '⚠ Error Processing Document',
        html: `
          <h2>Terjadi Error</h2>
          <p>${message}</p>
        `
      });

      logger.info(`✉️ Error email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error('Email error:', error);
    }
  }
}

export const emailService = new EmailService();