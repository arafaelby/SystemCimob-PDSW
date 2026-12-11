import 'dotenv/config';
import {performance} from 'node:perf_hooks';
const base=process.env.API_URL||'http://localhost:3000/api/v1';
const comercial=process.argv.includes('--comercial');
const origin=process.env.FRONTEND_URL||'http://localhost:5173';
let cookie='';
if(comercial){
 const email=process.env.E2E_ADMIN_EMAIL,senha=process.env.E2E_ADMIN_PASSWORD;
 if(!email||!senha)throw Error('Configure E2E_ADMIN_EMAIL e E2E_ADMIN_PASSWORD no terminal.');
 const r=await fetch(base+'/auth/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email,senha}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Login falhou: '+r.status);
 cookie=r.headers.get('set-cookie')?.split(';')[0];if(!cookie)throw Error('Sessão não recebida');
}
try{
 for(const endpoint of comercial?['/health','/dashboard',...['imoveis','proprietarios','corretores','clientes','visitas','negociacoes','propostas','usuarios','auditoria'].map(x=>'/'+x+'?pagina=1&limite=20')]:['/health']){
 const times=[];for(let i=0;i<55;i++){const start=performance.now();const r=await fetch(base+endpoint,{headers:cookie?{Cookie:cookie}:{},signal:AbortSignal.timeout(10000)});await r.arrayBuffer();if(!r.ok)throw Error(endpoint+' falhou: '+r.status);if(i>=5)times.push(performance.now()-start);}
 times.sort((a,b)=>a-b);const p95=times[Math.ceil(times.length*.95)-1];console.log(JSON.stringify({endpoint,amostras:times.length,p95_ms:Math.round(p95),meta_500ms:p95<=500}));if(p95>500)process.exitCode=1;
 }
}finally{if(cookie)await fetch(base+'/auth/logout',{method:'POST',headers:{Origin:origin,Cookie:cookie},signal:AbortSignal.timeout(10000)});}
