import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: parseInt(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY || '',
    webhookSecret: process.env.SENDGRID_WEBHOOK_SECRET || '',
    fromEmail: process.env.SENDGRID_FROM_EMAIL || ''
  },
  
  mindee: {
    apiKey: process.env.MINDEE_API_KEY || ''
  },
  
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4'
  },
  
  quickbooks: {
    clientId: process.env.QUICKBOOKS_CLIENT_ID || '',
    clientSecret: process.env.QUICKBOOKS_CLIENT_SECRET || '',
    redirectUri: process.env.QUICKBOOKS_REDIRECT_URI || '',
    environment: process.env.QUICKBOOKS_ENVIRONMENT || 'sandbox'
  }
};

export default config;