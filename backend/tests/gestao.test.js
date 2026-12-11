import {test,expect,afterAll} from 'vitest';
import request from 'supertest';
import {app} from '../src/app.js';
import {prisma} from '../src/database/prisma.js';
import {valorProposta} from '../src/routes/gestao.js';
afterAll(()=>prisma.$disconnect());
test('valor de proposta positivo e monetário',()=>{for(const v of [0,-1,1.123,Infinity])expect(valorProposta.safeParse(v).success).toBe(false);expect(valorProposta.safeParse(120000.50).success).toBe(true);});
test('rotas de gestão exigem sessão',async()=>{for(const p of ['negociacoes','propostas','dashboard','auditoria','historicos/imoveis/1','ajuda'])expect((await request(app).get('/api/v1/'+p)).status).toBe(401);});
