import express from 'express';
import cookieParser from 'cookie-parser';
import {ZodError} from 'zod';
import {origem} from './middlewares/auth.js';
import {auth} from './routes/auth.js';
import {usuarios} from './routes/usuarios.js';
import {comercial} from './routes/comercial.js';
import {relacionamento} from './routes/relacionamento.js';
import {imagens} from './routes/imagens.js';
import {gestao} from './routes/gestao.js';
import {disponibilidade} from './routes/disponibilidade.js';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { prisma } from './database/prisma.js';
export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({origin:env.FRONTEND_URL,credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use(cookieParser());
app.use('/api/v1',origem);
app.use('/api/v1', (req,res,next)=>{res.set('Cache-Control','no-store');next();});
app.use('/api/v1/auth',auth);
app.use('/api/v1/usuarios',usuarios);
app.use('/api/v1',disponibilidade);
app.use('/api/v1',imagens);
app.use('/api/v1',gestao);
app.use('/api/v1',relacionamento);
app.use('/api/v1',comercial);
app.get('/api/v1/versao', (req,res)=>res.json({versao:'1.0-rc.3'}));
app.get('/api/v1/health', async (req,res) => {
 try { await prisma.$queryRaw`SELECT 1`; res.json({status:'ok',database:'connected'}); }
 catch { res.status(503).json({status:'unavailable',database:'disconnected'}); }
});
app.use((req,res)=>res.status(404).json({message:'Rota não encontrada'}));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);if(err.type==='entity.parse.failed')return res.status(400).json({message:'JSON inválido'});if(err instanceof ZodError)return res.status(400).json({message:'Dados inválidos',campos:err.issues.map(i=>({campo:i.path.join('.'),message:i.message}))});if(err.code==='P2002')return res.status(409).json({message:'Registro duplicado'});if(err.code==='P2003')return res.status(409).json({message:'Vínculo inválido'});const status=Number.isInteger(err.status)&&err.status>=400&&err.status<600?err.status:500;if(status>=500)console.error(err.name);res.status(status).json({message:status===500?'Erro interno':err.message});});
