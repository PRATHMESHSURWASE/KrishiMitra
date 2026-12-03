import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/krishimitra',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB !== 'false',
  jwtSecret:
    process.env.JWT_SECRET ||
    'krishimitra_dev_only_secret_change_in_production_32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  llmModel: process.env.LLM_MODEL || 'gemini-2.0-flash',
  dataGovApiKey: process.env.DATA_GOV_API_KEY || '',
  dataGovMandiResourceId:
    process.env.DATA_GOV_MANDI_RESOURCE_ID ||
    '9ef84268-d588-465a-a308-a864a43d0070',
  enamApiKey: process.env.ENAM_API_KEY || '',
  enamApiBaseUrl: process.env.ENAM_API_BASE_URL || '',
  imdApiKey: process.env.IMD_API_KEY || '',
  imdApiBaseUrl: process.env.IMD_API_BASE_URL || 'https://city.imd.gov.in/api',
  bhuvanApiToken: process.env.BHUVAN_API_TOKEN || '',
  bhuvanBaseUrl:
    process.env.BHUVAN_BASE_URL || 'https://bhuvan-app1.nrsc.gov.in/bhuvan',
  osrmBaseUrl: process.env.OSRM_BASE_URL || 'https://router.project-osrm.org',
};
