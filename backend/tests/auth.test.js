import {test,expect,afterAll} from 'vitest';
import request from 'supertest';
import {randomUUID} from 'node:crypto';
import {app} from '../src/app.js';
import {prisma as db} from '../src/database/prisma.js';
import {env} from '../src/config/env.js';
import {hashSenha,hashToken,token} from '../src/services/seguranca.js';
const origin=new URL(env.FRONTEND_URL).origin;
const api='/api/v1';
const ids=[];
async function criar(perfil, vincular=true){const p=await db.perfil.findUniqueOrThrow({where:{nome:perfil}});const email=`teste-${randomUUID()}@example.invalid`;const senha='Teste-Local-1234';const u=await db.usuario.create({data:{nome:'Teste automatizado',email,senha_hash:await hashSenha(senha),id_perfil:p.id_perfil}});ids.push(u.id_usuario);if(perfil==='Corretor'&&vincular)await db.corretor.create({data:{id_usuario:u.id_usuario,creci:randomUUID().slice(0,20),telefone:'87999999999'}});return {...u,senha};}
const post=(a,path,body)=>a.post(api+path).set('Origin',origin).send(body);
afterAll(async()=>{for(const id of ids){await db.log_auditoria.deleteMany({where:{OR:[{id_usuario:id},{entidade:'usuario',id_entidade:BigInt(id)}]}});for(const m of ['sessao','tentativa_login','token_recuperacao_senha'])await db[m].deleteMany({where:{id_usuario:id}});await db.corretor.deleteMany({where:{id_usuario:id}});await db.usuario.delete({where:{id_usuario:id}});}await db.$disconnect();});
test('login, RBAC, logout e proteção de origem',async()=>{const u=await criar('Corretor');const a=request.agent(app);expect((await a.get(api+'/auth/me')).status).toBe(401);expect((await a.post(api+'/auth/login').send({email:u.email,senha:u.senha})).status).toBe(403);const r=await post(a,'/auth/login',{email:u.email,senha:u.senha});expect(r.status).toBe(200);expect(r.headers['set-cookie'][0]).toContain('HttpOnly');expect(r.body.usuario.senha_hash).toBeUndefined();expect((await a.get(api+'/usuarios')).status).toBe(403);expect((await post(a,'/auth/logout',{})).status).toBe(204);expect((await a.get(api+'/auth/me')).status).toBe(401);},30000);
test('bloqueio e recuperação de uso único',async()=>{const u=await criar('Corretor');const a=request.agent(app);for(let i=0;i<5;i++)expect((await post(a,'/auth/login',{email:u.email,senha:'incorreta'})).status).toBe(401);expect((await post(a,'/auth/login',{email:u.email,senha:u.senha})).status).toBe(401);const raw=token();await db.token_recuperacao_senha.create({data:{id_usuario:u.id_usuario,token_hash:hashToken(raw),expira_em:new Date(Date.now()+1800000)}});expect((await post(a,'/auth/redefinir-senha',{token:raw,senha:'NovaSenha-1234'})).status).toBe(204);expect((await post(a,'/auth/redefinir-senha',{token:raw,senha:'NovaSenha-1234'})).status).toBe(400);expect((await post(a,'/auth/login',{email:u.email,senha:'NovaSenha-1234'})).status).toBe(200);},30000);
test('administrador consulta usuários sem hashes',async()=>{const u=await criar('Administrador');const a=request.agent(app);expect((await post(a,'/auth/login',{email:u.email,senha:u.senha})).status).toBe(200);const r=await a.get(api+'/usuarios?limite=1');expect(r.status).toBe(200);expect(r.body.dados.length).toBe(1);expect(r.body.dados[0].senha_hash).toBeUndefined();},30000);

test('corretor sem cadastro profissional não recebe sessão',async()=>{const u=await criar('Corretor',false);const a=request.agent(app);const r=await post(a,'/auth/login',{email:u.email,senha:u.senha});expect(r.status).toBe(403);expect(r.headers['set-cookie']).toBeUndefined();expect((await a.get(api+'/auth/me')).status).toBe(401);},30000);
