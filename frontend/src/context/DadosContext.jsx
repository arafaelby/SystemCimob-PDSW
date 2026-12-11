import {useLocation} from 'react-router-dom';
import {createContext,useContext,useCallback,useEffect,useState,useRef} from 'react';
import {useAuth} from './AuthContext';
import {api,imagemUrl} from '../services/api';
const DadosContext=createContext(null);
const vazio=()=>Object.fromEntries(['usuarios','imoveis','proprietarios','corretores','clientes','visitas','negociacoes','propostas','atendimentos','logs','tokens','historicos','historicoSituacoes','historicoCorretores','historicoVisitas','historicoNegociacoes','ajuda','notificacoes'].map(k=>[k,[]]));
export const map={proprietarios:r=>({...r,id:r.id_proprietario,documento:r.cpf_cnpj,email:r.email||''}),corretores:r=>({...r,id:r.id_corretor,nome:r.rel_id_usuario?.nome,email:r.rel_id_usuario?.email,usuarioId:r.id_usuario}),imoveis:r=>({...r,id:r.id_imovel,tipo:r.rel_id_tipo_imovel?.nome,situacao:r.rel_id_situacao?.nome,valor:Number(r.valor),endereco:r.rel_id_endereco||{},area:r.area_m2,caracteristicas:[],imagem:r.back_imagem_imovel_id_imovel?.[0]?imagemUrl(r.id_imovel,r.back_imagem_imovel_id_imovel[0].id_imagem):'',proprietarioId:r.back_proprietario_imovel_id_imovel?.[0]?.id_proprietario,corretorId:r.back_imovel_corretor_id_imovel?.find(x=>x.principal)?.id_corretor}),clientes:r=>({...r,id:r.id_cliente,cpf:r.cpf||'',email:r.email||'',origem:r.rel_id_origem?.nome,corretorId:r.id_corretor,consentimentoLgpd:r.consentimento_lgpd,imoveisInteresse:(r.back_cliente_imovel_id_cliente||[]).map(x=>x.id_imovel),preferencia:{tipo:r.back_preferencia_cliente_id_cliente?.[0]?.rel_id_tipo_imovel?.nome||"Casa",finalidade:r.back_preferencia_cliente_id_cliente?.[0]?.finalidade||"Venda",valorMin:r.back_preferencia_cliente_id_cliente?.[0]?.valor_min||"",valorMax:r.back_preferencia_cliente_id_cliente?.[0]?.valor_max||"",quartosMin:r.back_preferencia_cliente_id_cliente?.[0]?.quartos_min||"",bairroCidade:r.back_preferencia_cliente_id_cliente?.[0]?.bairro_cidade||""}}),visitas:r=>({...r,id:r.id_visita,clienteId:r.id_cliente,imovelId:r.id_imovel,corretorId:r.id_corretor,status:r.rel_id_status_visita?.nome,inicio:r.data_hora_inicio,fim:r.data_hora_fim}),negociacoes:r=>({...r,id:r.id_negociacao,clienteId:r.id_cliente,imovelId:r.id_imovel,corretorId:r.id_corretor,status:r.rel_id_status_negociacao?.nome,abertura:r.data_abertura}),propostas:r=>({...r,id:r.id_proposta,negociacaoId:r.id_negociacao,tipo:r.rel_id_tipo_proposta?.nome,status:r.rel_id_status_proposta?.nome,valor:Number(r.valor),dataHora:r.data_hora}),atendimentos:r=>({...r,id:r.id_atendimento,clienteId:r.id_cliente,corretorId:r.id_corretor,imovelId:r.id_imovel,dataHora:r.data_hora}),usuarios:r=>r};
async function listar(k){let p=1,rows=[];while(true){const r=await api(`/${k}?pagina=${p}&limite=100`);rows.push(...r.dados);if(rows.length>=r.total||!r.dados.length)break;p++}return rows.map(map[k]|| (x=>x))}
// Carrega apenas dependências da tela atual; mantém seletores completos.
function dependencias(path,perfil){
 const [mod,registro]=path.split('/').filter(Boolean);
 const grupos={painel:['imoveis','visitas','negociacoes','propostas','clientes','corretores'],imoveis:registro?['imoveis','proprietarios','corretores']:['corretores'],proprietarios:registro?['proprietarios','imoveis']:['imoveis'],corretores:registro?['corretores','usuarios','clientes','visitas']:['clientes','visitas'],clientes:registro?['clientes','corretores','imoveis','atendimentos']:['corretores'],visitas:registro?['visitas','clientes','imoveis','corretores']:['clientes','imoveis','corretores'],negociacoes:['negociacoes','propostas','clientes','imoveis','corretores','usuarios'],propostas:['negociacoes','propostas','clientes','imoveis','corretores'],usuarios:registro?['usuarios']:[],atendimentos:['atendimentos','clientes','imoveis','corretores'],auditoria:['usuarios']};
 return [...new Set(['notificacoes',...(grupos[mod]||[])])].filter(k=>k!=='usuarios'||perfil==='Administrador').filter(k=>k!=='corretores'||perfil!=='Corretor');
}
export function ProvedorDados({children}){
 const {usuario}=useAuth();
 const {pathname}=useLocation();
 const escopo=dependencias(pathname,usuario?.perfil).join(',');
 const [escopoPronto,setEscopoPronto]=useState(null);
 const [dados,setDados]=useState(vazio),[erro,setErro]=useState(''),[carregando,setCarregando]=useState(false),[pronto,setPronto]=useState(false);
 const [falhas,setFalhas]=useState([]);
 const versao=useRef(0);
 const atualizar=useCallback(async()=>{
  if(!usuario)return;
  const atual=++versao.current;
  setCarregando(true);
  try{
   const corretor=usuario.perfil==='Corretor';
   const keys=escopo.split(',');
   const results=await Promise.allSettled(keys.map(listar));
   const next=vazio(),problemas=[];
   results.forEach((r,i)=>{if(r.status==='fulfilled')next[keys[i]]=r.value;else problemas.push(`${keys[i]}: ${r.reason.message}`);});
   if(corretor){try{next.corretores=[map.corretores(await api('/corretores/me'))];}catch(e){problemas.push(`Vínculo do corretor: ${e.message}`);}}
   next.logs=(next.auditoria||[]).map(x=>({...x,id:x.id_log,dataHora:x.data_hora,usuarioNome:next.usuarios.find(u=>u.id===x.id_usuario)?.nome||String(x.id_usuario)}));
   if(atual!==versao.current)return;
   setDados(next);setFalhas(problemas);setEscopoPronto(escopo);setPronto(true);setErro('');
  }catch(e){if(atual===versao.current)setErro(e.message)}finally{if(atual===versao.current)setCarregando(false)}
 },[usuario,escopo]);
 useEffect(()=>{setPronto(false);setDados(vazio());setFalhas([]);if(usuario)atualizar();return()=>{versao.current++}},[usuario,atualizar]);
 const alterar=()=>{throw new Error('Esta operação ainda não foi integrada à API. Nenhum dado foi salvo.')};
 return <DadosContext.Provider value={{dados,alterar,atualizar,erro,carregando,pronto:pronto&&escopoPronto===escopo,falhas}}>{children}</DadosContext.Provider>
}
export function useDados(){return useContext(DadosContext)}
