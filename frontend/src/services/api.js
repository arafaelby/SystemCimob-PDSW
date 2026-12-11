const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');
export async function api(path, method='GET', body) {
 const r=await fetch(base+path,{method,credentials:'include',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const data=r.status===204?null:await r.json();
 if(!r.ok) throw Object.assign(new Error((data?.campos?.length?data.campos.map(x=>`${x.campo}: ${x.message}`).join('; '):data?.message)||'Falha na API'),{status:r.status});
 return data;
}

export const imagemUrl=(id,img)=>`${base}/imoveis/${id}/imagens/${img}`;
export async function enviarImagem(id,arquivo){const r=await fetch(`${base}/imoveis/${id}/imagens`,{method:'POST',credentials:'include',headers:{'Content-Type':arquivo.type},body:arquivo});if(!r.ok)throw Error((await r.json()).message||'Falha no envio da imagem');return r.json();}
export async function catalogo(path,grupo,nome,chave){const c=await api(path);const item=c[grupo].find(x=>x.nome===nome);if(!item)throw Error('Opção não cadastrada: '+nome);return item[chave];}
