import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './database/prisma.js';
await prisma.$connect();
const server=app.listen(env.PORT,()=>console.log(`API na porta ${env.PORT}`));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(async()=>{await prisma.$disconnect();process.exit(0)}));
