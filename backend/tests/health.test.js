import {test,expect} from 'vitest';
import request from 'supertest';
import {app} from '../src/app.js';
import {prisma} from '../src/database/prisma.js';
test('conexão real com PostgreSQL',async()=>{try{const r=await request(app).get('/api/v1/health');expect(r.status).toBe(200);expect(r.body.database).toBe('connected');}finally{await prisma.$disconnect();}});
