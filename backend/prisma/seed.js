import 'dotenv/config';
import {seedPermissoes} from '../src/services/permissoes.js';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
const db=new PrismaClient();
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase();
const senha=process.env.ADMIN_PASSWORD;
if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !senha || senha.length<12 || Buffer.byteLength(senha)>72) throw new Error('Configure ADMIN_EMAIL e ADMIN_PASSWORD (12 a 72 bytes).');
try { await db.$transaction(async tx=>{
 const catalogos={perfil:['Administrador','Gerente','Corretor'],tipo_imovel:['Casa','Apartamento','Terreno','Sala Comercial','Kitnet'],caracteristica:['Piscina','Varanda','Elevador','Quintal','Garagem coberta','Área de lazer'],situacao_imovel:['Disponível','Reservado','Vendido','Alugado'],origem_contato:['Indicação','Site','Telefone','Redes sociais'],status_visita:['Agendada','Realizada','Cancelada','Não realizada'],status_negociacao:['Aberta','Em negociação','Encerrada','Desistida'],tipo_proposta:['Proposta inicial','Contraproposta'],status_proposta:['Pendente','Aceita','Recusada','Em negociação']};
 for(const [model,nomes] of Object.entries(catalogos)) for(const nome of nomes) await tx[model].upsert({where:{nome},update:{},create:{nome}});
 await seedPermissoes(tx);
 const perfil=await tx.perfil.findUniqueOrThrow({where:{nome:'Administrador'}});
 await tx.usuario.upsert({where:{email},update:{},create:{email,nome:'Administrador',id_perfil:perfil.id_perfil,senha_hash:await bcrypt.hash(senha,12)}});
 }); console.log('Seed concluído'); } finally {await db.$disconnect();}
