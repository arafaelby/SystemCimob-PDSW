import {createContext,useContext,useEffect,useState} from 'react';
import {api} from '../services/api';
const AuthContext=createContext(null);
export function ProvedorAuth({children}){
 const [usuario,setUsuario]=useState(null),[carregando,setCarregando]=useState(true),[erro,setErro]=useState('');
 useEffect(()=>{let ativo=true;api('/auth/me').then(r=>{if(ativo)setUsuario(r.usuario)}).catch(e=>{if(ativo&&e.status!==401)setErro(e.message)}).finally(()=>{if(ativo)setCarregando(false)});return()=>{ativo=false}},[]);
 async function entrar(email,senha){try{const r=await api('/auth/login','POST',{email,senha});setUsuario(r.usuario);return {ok:true}}catch(e){return {ok:false,mensagem:e.message}}}
 async function sair(){try{await api('/auth/logout','POST');setUsuario(null);return true}catch(e){if(e.status===401){setUsuario(null);return true}alert(e.message);return false}}
 async function solicitarRecuperacao(email){try{const r=await api('/auth/recuperar-senha','POST',{email});return {ok:true,mensagem:r.message}}catch(e){return {ok:false,mensagem:e.message}}}
 async function redefinirSenha(token,senha,confirmacao){if(senha!==confirmacao)return {ok:false,mensagem:'As senhas não conferem.'};try{await api('/auth/redefinir-senha','POST',{token,senha});setUsuario(null);return {ok:true,mensagem:'Senha redefinida.'}}catch(e){return {ok:false,mensagem:e.message}}}
 return <AuthContext.Provider value={{usuario,carregando,erro,entrar,sair,solicitarRecuperacao,redefinirSenha}}>{children}</AuthContext.Provider>
}
export function useAuth(){return useContext(AuthContext)}
