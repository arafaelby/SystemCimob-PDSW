import {z} from 'zod';
export const id=z.coerce.number().int().positive().max(2147483647);
const dig=v=>v.replace(/\D/g,'');
export function documento(v){const s=dig(v);if(![11,14].includes(s.length)||/^(\d)\1+$/.test(s))return false;const calc=(a,w)=>{const r=a.split('').reduce((n,c,i)=>n+Number(c)*w[i],0)%11;return r<2?0:11-r};const w=s.length===11?[10,9,8,7,6,5,4,3,2]:[5,4,3,2,9,8,7,6,5,4,3,2];const a=s.slice(0,-2);const x=calc(a,w);return s===a+x+calc(a+x,s.length===11?[11,...w]:[6,...w]);}
export const cpfCnpj=z.string().regex(/^[\d.\/-]+$/).refine(documento,'CPF/CNPJ inválido').transform(dig);
export const telefone=z.string().regex(/^[\d ()-]+$/).transform(dig).refine(v=>/^\d{10,11}$/.test(v),'Telefone inválido');
export const cep=z.string().regex(/^\d{5}-?\d{3}$/).transform(dig);
export const texto=(max)=>z.string().trim().min(1).max(max);
export const pagina=z.object({pagina:z.coerce.number().int().min(1).max(100000).default(1),limite:z.coerce.number().int().min(1).max(100).default(20),busca:z.string().max(150).default(''),ativo:z.enum(['true','false']).default('true')});
