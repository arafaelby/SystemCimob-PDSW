import {useEffect,useState} from 'react';
import {api} from '../services/api';
export function usePaginaApi(path, revisao){
 const [pagina,setPagina]=useState(1),[limite,setLimite]=useState(10),[resultado,setResultado]=useState({dados:[],total:0}),[erro,setErro]=useState(''),[carregando,setCarregando]=useState(true);
 useEffect(()=>{let ativo=true;setCarregando(true);setErro('');api(`${path}${path.includes('?')?'&':'?'}pagina=${pagina}&limite=${limite}`).then(r=>{if(!ativo)return;const ultima=Math.max(1,Math.ceil(r.total/limite));if(pagina>ultima){setPagina(ultima);return;}setResultado(r);}).catch(e=>{if(ativo){setErro(e.message);setResultado({dados:[],total:0});}}).finally(()=>{if(ativo)setCarregando(false)});return()=>{ativo=false}},[path,pagina,limite,revisao]);
 return {...resultado,erro,carregando,pagina,limite,setPagina,setLimite:n=>{setLimite(n);setPagina(1)}};
}
