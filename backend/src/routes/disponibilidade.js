import {Router} from 'express';
import {z} from 'zod';
import {prisma as db} from '../database/prisma.js';
import {autenticar,permitir} from '../middlewares/auth.js';
import {erro,serial} from '../services/seguranca.js';
import {id} from '../validators/comercial.js';
export const disponibilidade=Router();
const hora=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const schema=z.array(z.object({dia_semana:z.number().int().min(1).max(7),inicio:hora,fim:hora}).strict()).max(70).superRefine((rows,ctx)=>{rows.forEach((r,i)=>{if(r.inicio>=r.fim||rows.slice(0,i).some(s=>s.dia_semana===r.dia_semana&&s.inicio<r.fim&&s.fim>r.inicio))ctx.addIssue({code:'custom',path:[i],message:'Horário inválido ou sobreposto'});});});
const time=s=>new Date(`1970-01-01T${s}:00.000Z`);
const format=r=>({dia_semana:r.dia_semana,inicio:r.hora_inicio.toISOString().slice(11,16),fim:r.hora_fim.toISOString().slice(11,16)});
const path='/corretores/:id/disponibilidade';
const guard=[autenticar,permitir('corretores.gerenciar')];
async function broker(tx,k){if(!(await tx.corretor.findUnique({where:{id_corretor:k}}))?.ativo)throw erro(404,'Corretor ativo não encontrado');}
disponibilidade.get(path,...guard,async(req,res)=>{const k=id.parse(req.params.id);await broker(db,k);res.json((await db.disponilidade_corretor.findMany({where:{id_corretor:k},orderBy:[{dia_semana:'asc'},{hora_inicio:'asc'}]})).map(format));});
disponibilidade.put(path,...guard,async(req,res)=>{const k=id.parse(req.params.id),rows=schema.parse(req.body);await serial(db,async tx=>{await broker(tx,k);const old=await tx.disponilidade_corretor.findMany({where:{id_corretor:k}});await tx.disponilidade_corretor.deleteMany({where:{id_corretor:k}});if(rows.length)await tx.disponilidade_corretor.createMany({data:rows.map(r=>({id_corretor:k,dia_semana:r.dia_semana,hora_inicio:time(r.inicio),hora_fim:time(r.fim)}))});await tx.log_auditoria.create({data:{id_usuario:req.usuario.id,entidade:'disponilidade_corretor',id_entidade:BigInt(k),acao:'EDITAR',dados_anteriores:JSON.stringify(old.map(format)),dados_novos:JSON.stringify(rows)}});});res.json(rows);});
