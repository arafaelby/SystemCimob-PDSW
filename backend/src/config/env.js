import 'dotenv/config';
import { z } from 'zod';
export const env=z.object({DATABASE_URL:z.string().min(1),PORT:z.coerce.number().int().positive().default(3000),FRONTEND_URL:z.string().url(),NODE_ENV:z.enum(['development','test','production']).default('development'),JWT_SECRET:z.string().min(64),SMTP_HOST:z.string().optional(),SMTP_PORT:z.coerce.number().int().positive().default(587),SMTP_SECURE:z.enum(['true','false']).default('false'),SMTP_USER:z.string().optional(),SMTP_PASSWORD:z.string().optional(),SMTP_FROM:z.string().optional()}).parse(process.env);
