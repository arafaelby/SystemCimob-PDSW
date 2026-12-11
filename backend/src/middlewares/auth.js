import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';
import {prisma} from '../database/prisma.js';
import {erro,publico} from '../services/seguranca.js';
export const cookie='systemcimob_session';
export const cookieOptions={httpOnly:true,secure:env.NODE_ENV==='production',sameSite:'strict',path:'/api/v1'};
export function origem(req,res,next){if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.get('origin')!==new URL(env.FRONTEND_URL).origin) return next(erro(403,'Origem não autorizada'));next();}
export async function autenticar(req,res,next){let claims;try{claims=jwt.verify(req.cookies[cookie]||'',env.JWT_SECRET,{algorithms:['HS256'],issuer:'systemcimob',audience:'systemcimob-web'});}catch{return next(erro(401,'Sessão inválida'));}const s=await prisma.sessao.findUnique({where:{id_sessao:claims.sid},include:{rel_id_usuario:{include:{rel_id_perfil:{include:{back_perfil_permissao_id_perfil:{include:{rel_id_permissao:true}}}}}}}});if(!s||s.revogado_em||s.expira_em<=new Date()||!s.rel_id_usuario.ativo||String(s.id_usuario)!==claims.sub)throw erro(401,'Sessão inválida');if(s.rel_id_usuario.rel_id_perfil.nome==='Corretor'&&!await prisma.corretor.findFirst({where:{id_usuario:s.id_usuario,ativo:true}}))throw erro(401,'Cadastro profissional indisponível');req.sessao=s.id_sessao;req.usuario=publico(s.rel_id_usuario);req.permissoes=s.rel_id_usuario.rel_id_perfil.back_perfil_permissao_id_perfil.map(p=>p.rel_id_permissao.codigo);next();}
export const permitir=(codigo)=>(req,res,next)=>req.permissoes?.includes(codigo)?next():next(erro(403,'Acesso negado'));
