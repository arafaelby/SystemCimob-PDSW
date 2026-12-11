import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, cp, stat, readdir } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(process.env.BACKUP_DIR||'../backups');
const uploads=path.resolve(process.env.UPLOAD_DIR||'uploads');
if(root===uploads||root.startsWith(uploads+path.sep)||uploads.startsWith(root+path.sep))throw Error('Diretórios de backup e uploads devem ser separados');
const url=new URL(process.env.DATABASE_URL);
const env={...process.env,PGPASSWORD:decodeURIComponent(url.password)};delete env.DATABASE_URL;
await mkdir(root,{recursive:true,mode:0o700});
const temp=await mkdtemp(path.join(root,'.partial-'));
try{
 const args=['-h',url.hostname,'-p',url.port||'5432','-U',decodeURIComponent(url.username),'-d',decodeURIComponent(url.pathname.slice(1)),'-Fc','-f',path.join(temp,'database.dump'),'--no-password'];
 const r=spawnSync(process.env.PG_DUMP||'pg_dump',args,{env,stdio:'inherit'});
 if(r.error||r.status!==0)throw Error('pg_dump falhou; confira instalação e conexão');
 if(!(await stat(path.join(temp,'database.dump'))).size)throw Error('Backup vazio');
 try{await stat(uploads);await cp(uploads,path.join(temp,'uploads'),{recursive:true});}catch(e){if(e.code!=='ENOENT')throw e;await mkdir(path.join(temp,'uploads'),{recursive:true});}
 const dest=path.join(root,'backup-'+new Date().toISOString().replace(/[:.]/g,'-'));
 await rename(temp,dest);console.log('Backup criado:',dest);
 // Retenção conservadora: não excluir automaticamente backups existentes.
}catch(e){await rm(temp,{recursive:true,force:true});throw e;}
