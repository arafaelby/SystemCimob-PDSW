import {usePaginaApi} from "../hooks/usePaginaApi";
import {map} from "../context/DadosContext";
import {api} from "../services/api";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDados } from "../hooks/useDados";
import { useAuth } from "../hooks/useAuth";
import { Cabecalho, Campo, Selo, Tabela, nomeDe } from "../components/Interface";
import { dataHora, moeda, proximoId, registrarLog, emailValido } from "../utils/formatar";

export function Propostas(){
 const {dados,alterar,atualizar}=useDados();
 const [aba,setAba]=useState("negociacoes");
 const [busca,setBusca]=useState("");
 const [filtroStatus,setFiltroStatus]=useState("Todas");
 function mudarStatus(id,status){alterar(base=>{const p=base.propostas.find(x=>x.id===id);if(p)p.status=status;});}
 async function excluirNegociacao(item){const motivo=prompt("Motivo da desistência");if(!motivo)return;try{await api(`/negociacoes/${item.id}/encerrar`,"POST",{motivo});await atualizar()}catch(e){alert(e.message)}}
 function excluirProposta(item){if(!window.confirm("Deseja realmente excluir esta proposta?"))return;alterar(base=>{base.propostas=base.propostas.filter(x=>x.id!==item.id);});}
 const filtros=new URLSearchParams({busca,...(filtroStatus!=="Todas"?{status:filtroStatus}:{})});
 const cn=usePaginaApi("/negociacoes?"+filtros,dados);
 const cp=usePaginaApi("/propostas?"+filtros,dados);
 const negociacoes=cn.dados.map(map.negociacoes),propostas=cp.dados.map(map.propostas);
 return <>
  <Cabecalho titulo="Propostas e Negociações" descricao="Acompanhe manifestações, valores e etapas das negociações." acoes={
    aba==="negociacoes"
      ? <Link className="link-botao" to="/negociacoes/nova">+ Nova negociação</Link>
      : <Link className="link-botao" to="/propostas/nova">+ Nova proposta</Link>
  }/>
  <div className="pn-tabs" role="tablist" aria-label="Propostas e negociações">
   <button type="button" role="tab" aria-selected={aba==="negociacoes"} className={aba==="negociacoes"?"pn-tab active":"pn-tab"} onClick={()=>{setAba("negociacoes");setBusca("");setFiltroStatus("Todas");}}>Negociações</button>
   <button type="button" role="tab" aria-selected={aba==="propostas"} className={aba==="propostas"?"pn-tab active":"pn-tab"} onClick={()=>{setAba("propostas");setBusca("");setFiltroStatus("Todas");}}>Propostas</button>
  </div>
  <div className="toolbar pn-toolbar">
   <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder={aba==="negociacoes"?"Pesquisar por cliente, imóvel ou corretor...":"Pesquisar por cliente, imóvel ou tipo de proposta..."}/>
   <label>Status <select value={filtroStatus} onChange={e=>setFiltroStatus(e.target.value)}>
    <option>Todas</option>
    {(aba==="negociacoes"?["Aberta","Em negociação","Encerrada","Desistida"]:["Pendente","Em negociação","Aceita","Recusada"]).map(x=><option key={x}>{x}</option>)}
   </select></label>
  </div>
  {aba==="negociacoes"?<>
   <div className="pn-summary"><span>{cn.total} negociações</span><span>{dados.propostas.length} propostas registradas</span></div>
   <Tabela consulta={cn} quantidade={negociacoes.length} vazia="Nenhuma negociação encontrada." colunas={["Data da negociação","Proposta atual","Cliente","Status","Imóvel","Corretor","Ações"]}>
    {negociacoes.map(n=>{
     const vinculadas=dados.propostas.filter(p=>p.negociacaoId===n.id).sort((a,b)=>new Date(b.dataHora)-new Date(a.dataHora));
     const atual=vinculadas[0];
     return <tr key={n.id}>
      <td>{dataHora(n.abertura)}</td><td>{atual?moeda(atual.valor):"—"}</td>
      <td>{nomeDe(dados.clientes,n.clienteId)}</td><td><Selo valor={n.status}/></td>
      <td>{nomeDe(dados.imoveis,n.imovelId,"titulo")}</td><td>{nomeDe(dados.corretores,n.corretorId)}</td>
      <td className="pn-actions"><Link className="table-action" to={`/negociacoes/${n.id}`}>Exibir</Link><button type="button" className="table-action-btn excluir" onClick={()=>excluirNegociacao(n)}>Encerrar</button></td>
     </tr>;
    })}
   </Tabela>
  </>:<>
   <div className="pn-summary"><span>{cp.total} propostas encontradas</span><span>{dados.negociacoes.length} negociações no sistema</span></div>
   <Tabela consulta={cp} quantidade={propostas.length} vazia="Nenhuma proposta encontrada." colunas={["Data","Proposta","Cliente","Status","Imóvel","Corretor","Ações"]}>
    {propostas.map(p=>{const n=dados.negociacoes.find(x=>x.id===p.negociacaoId);return <tr key={p.id}>
     <td>{dataHora(p.dataHora)}</td><td><strong>{moeda(p.valor)}</strong><small className="pn-subtext">{p.tipo}</small></td>
     <td>{nomeDe(dados.clientes,n?.clienteId)}</td><td><Selo valor={p.status}/></td>
     <td>{nomeDe(dados.imoveis,n?.imovelId,"titulo")}</td><td>{nomeDe(dados.corretores,n?.corretorId)}</td>
     <td className="pn-actions"><Link className="table-action" to={`/propostas/${p.id}`}>Exibir</Link><Link className="table-action" to={`/propostas/${p.id}/editar`}>Editar</Link></td>
    </tr>;})}
   </Tabela>
  </>}
 </>;
}

export function PropostaDetalhe(){
 const {id}=useParams(); const {dados}=useDados();
 const proposta=dados.propostas.find(x=>x.id===Number(id));
 if(!proposta)return <p className="vazio">Proposta não encontrada.</p>;
 const negociacao=dados.negociacoes.find(x=>x.id===proposta.negociacaoId);
 return <><Cabecalho titulo="Detalhes da proposta" descricao="Consulte os dados e o andamento desta manifestação." acoes={<Link className="btn btn-outline" to="/propostas">← Voltar às propostas</Link>}/>
  <section className="painel-bloco pn-detail">
   <div className="detail-grid">
    <div><small>TIPO</small><strong>{proposta.tipo}</strong></div>
    <div><small>VALOR</small><strong>{moeda(proposta.valor)}</strong></div>
    <div><small>CLIENTE</small><strong>{nomeDe(dados.clientes,negociacao?.clienteId)}</strong></div>
    <div><small>IMÓVEL</small><strong>{nomeDe(dados.imoveis,negociacao?.imovelId,"titulo")}</strong></div>
    <div><small>CORRETOR</small><strong>{nomeDe(dados.corretores,negociacao?.corretorId)}</strong></div>
    <div><small>DATA</small><strong>{dataHora(proposta.dataHora)}</strong></div>
    <div><small>STATUS</small><strong><Selo valor={proposta.status}/></strong></div>
    <div className="pn-observation"><small>OBSERVAÇÕES</small><strong>{proposta.observacao||"—"}</strong></div>
   </div>
   <div className="grupo-botoes"><Link className="link-botao secundario" to="/propostas">Voltar</Link><Link className="link-botao" to={`/propostas/${proposta.id}/editar`}>Editar proposta</Link></div>
  </section>
 </>;
}

export function Usuarios(){
 const {dados,alterar,atualizar}=useDados(); const {usuario}=useAuth(); const [busca,setBusca]=useState(""); const [perfil,setPerfil]=useState("Todos"); const [situacao,setSituacao]=useState("Todos");
 async function excluir(u){if(!confirm('Desativar usuário?'))return;try{await api(`/usuarios/${u.id}`,'DELETE');await atualizar()}catch(e){alert(e.message)}}
 const consulta=usePaginaApi("/usuarios?"+new URLSearchParams({busca,...(perfil!=="Todos"?{perfil}:{}),...(situacao!=="Todos"?{ativo:String(situacao==="Ativo")}:{})}),dados);
 const lista=consulta.dados;

 return <><Cabecalho titulo="Usuário" descricao="Gerencie os usuários e seus níveis de acesso." acoes={<Link className="link-botao" to="/usuarios/novo">+ Novo usuário</Link>}/><div className="toolbar"><input placeholder="⌕  Pesquisar por nome ou e-mail..." value={busca} onChange={e=>setBusca(e.target.value)}/><label>PERFIL <select value={perfil} onChange={e=>setPerfil(e.target.value)}><option>Todos</option><option>Administrador</option><option>Gerente</option><option>Corretor</option></select></label><label>SITUAÇÃO <select value={situacao} onChange={e=>setSituacao(e.target.value)}><option>Todos</option><option>Ativo</option><option>Inativo</option></select></label></div><Tabela consulta={consulta} quantidade={lista.length} vazia="Nenhum usuário encontrado." colunas={["Nome","E-mail","Perfil","Status","Ações"]}>{lista.map(u=><tr key={u.id}><td><strong>{u.nome}</strong></td><td>{u.email}</td><td>{u.perfil}</td><td><Selo valor={u.ativo?"Ativo":"Inativo"}/></td><td className="acoes-tabela"><Link className="table-action" to={`/usuarios/${u.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={()=>excluir(u)}>Excluir</button></td></tr>)}</Tabela></>;
}

export function UsuarioForm(){
 const {id}=useParams(); const {dados,alterar,atualizar}=useDados(); const {usuario}=useAuth(); const navegar=useNavigate();
 const atual=dados.usuarios.find(x=>x.id===Number(id)); const [form,setForm]=useState(atual?{...atual}:{nome:"",email:"",senha:"",perfil:"Corretor",ativo:true}); const [erro,setErro]=useState("");
 if(id&&!atual)return <p className="vazio">Usuário não encontrado.</p>;
 async function salvar(e){e.preventDefault();try{const perfis=await api('/usuarios/perfis');const body={nome:form.nome,email:form.email,id_perfil:perfis.find(x=>x.nome===form.perfil)?.id_perfil,ativo:form.ativo,...(form.senha?{senha:form.senha}:{})};await api(atual?`/usuarios/${atual.id}`:'/usuarios',atual?'PATCH':'POST',body);await atualizar();navegar('/usuarios')}catch(e){setErro(e.message)}}
 return <><Cabecalho titulo={atual?"Editar usuário":"Novo usuário"} descricao="Configure os dados de acesso e o perfil do funcionário."/><form className="painel-bloco" onSubmit={salvar}>{erro&&<div className="auth-message">{erro}</div>}<div className="grade-form"><Campo rotulo="Nome completo"><input value={form.nome} onChange={e=>setForm({...form,nome:e.target.value})} required/></Campo><Campo rotulo="E-mail"><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></Campo>{!atual&&<Campo rotulo="Senha inicial"><input type="password" minLength={8} value={form.senha} onChange={e=>setForm({...form,senha:e.target.value})} required/></Campo>}<Campo rotulo="Perfil"><select value={form.perfil} onChange={e=>setForm({...form,perfil:e.target.value})}><option>Administrador</option><option>Gerente</option><option>Corretor</option></select></Campo>{atual&&<label className="check-linha"><input type="checkbox" checked={form.ativo} onChange={e=>setForm({...form,ativo:e.target.checked})}/> Usuário ativo</label>}</div><div className="grupo-botoes"><Link className="link-botao secundario" to="/usuarios">Cancelar</Link><button className="botao" type="submit">Salvar usuário</button></div></form></>;
}

export function Atendimentos(){
 const {dados}=useDados();
 return <><Cabecalho titulo="Atendimentos" descricao="Acompanhe os contatos e interações realizados com clientes."/><Tabela quantidade={(dados.atendimentos||[]).length} vazia="Nenhum atendimento registrado." colunas={["Data","Cliente","Canal","Imóvel relacionado","Descrição","Corretor"]}>{(dados.atendimentos||[]).map(a=><tr key={a.id}><td>{dataHora(a.dataHora)}</td><td>{nomeDe(dados.clientes,a.clienteId)}</td><td>{a.canal}</td><td>{nomeDe(dados.imoveis,a.imovelId,"titulo")}</td><td>{a.descricao}</td><td>{nomeDe(dados.corretores,a.corretorId)}</td></tr>)}</Tabela></>;
}


export function Historico(){
 const [lista,setLista]=useState([]),[erro,setErro]=useState(''),[carregando,setCarregando]=useState(true),[pagina,setPagina]=useState(1),[total,setTotal]=useState(0),[tipo,setTipo]=useState('Todos'),[limite,setLimite]=useState(10);
 useEffect(()=>{let ativo=true;setCarregando(true);setErro('');api(`/historicos?pagina=${pagina}&limite=${limite}&tipo=${encodeURIComponent(tipo)}`).then(r=>{if(ativo){setLista(r.dados);setTotal(r.total);if(pagina>Math.max(1,Math.ceil(r.total/limite)))setPagina(1)}}).catch(e=>{if(ativo){setErro(e.message);setLista([]);setTotal(0)}}).finally(()=>{if(ativo)setCarregando(false)});return()=>{ativo=false};},[pagina,limite,tipo]);
 return <><Cabecalho titulo="Histórico" descricao="Consulte as alterações registradas nas operações."/><div className="grupo-botoes"><label>Tipo de histórico <select value={tipo} onChange={e=>{setTipo(e.target.value);setPagina(1)}}>{['Todos','Visita','Corretor','Imóvel','Negociação','Proposta'].map(t=><option key={t}>{t}</option>)}</select></label><label>Registros por página <select value={limite} onChange={e=>{setLimite(Number(e.target.value));setPagina(1)}}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label></div>{erro&&<p role="alert">{erro}</p>}{carregando?<p>Carregando histórico...</p>:<Tabela paginar={false} quantidade={total} vazia="Nenhuma alteração encontrada." colunas={["Data e hora","Tipo","Referência","Descrição","Responsável"]}>{lista.map(x=><tr key={x.id}><td>{dataHora(x.data)}</td><td>{x.tipo}</td><td>{x.referencia}</td><td>{x.descricao}</td><td>{x.responsavel}</td></tr>)}</Tabela>}<div className="grupo-botoes"><button disabled={carregando||pagina===1} onClick={()=>setPagina(p=>p-1)}>Anterior</button><span>Página {pagina} de {Math.max(1,Math.ceil(total/limite))} · {total?((pagina-1)*limite+1):0}–{Math.min(pagina*limite,total)} de {total} registros</span><button disabled={carregando||pagina*limite>=total} onClick={()=>setPagina(p=>p+1)}>Próxima</button></div></>;
}

export function Auditoria(){const {dados}=useDados();const consulta=usePaginaApi("/auditoria",dados);const lista=consulta.dados.map(x=>({...x,id:x.id_log,dataHora:x.data_hora,usuarioNome:dados.usuarios.find(u=>u.id===x.id_usuario)?.nome||String(x.id_usuario)}));return <><Cabecalho titulo="Auditoria e Logs" descricao="Registro de atividades e operações realizadas no sistema."/><Tabela consulta={consulta} quantidade={lista.length} vazia="Nenhum registro de auditoria disponível." colunas={["Data e hora","Usuário","Módulo","Ação","Descrição"]}>{lista.map((x,i)=><tr key={x.id||i}><td>{dataHora(x.dataHora||x.criadoEm)}</td><td>{x.usuarioNome||x.usuario||"Sistema"}</td><td>{x.entidade||x.modulo||"—"}</td><td>{x.acao||x.operacao||"—"}</td><td>{x.descricao||x.detalhes||"—"}</td></tr>)}</Tabela></>}

export function Ajuda(){return <><Cabecalho titulo="Ajuda" descricao="Orientações para utilizar os módulos do SystemCImob." mostrarAtualizar={false}/><div className="ajuda"><article><h2>Como cadastrar um imóvel?</h2><p>Acesse Imóveis, selecione Novo imóvel, preencha os dados cadastrais, endereço, proprietário e corretor responsável. Você também pode adicionar uma imagem do imóvel antes de salvar.</p></article><article><h2>Como cadastrar um corretor?</h2><p>Acesse Corretores e clique em Novo corretor. Informe os dados pessoais, e-mail de acesso, senha inicial e CRECI.</p></article><article><h2>Como agendar uma visita?</h2><p>Acesse Visitas, clique em Nova visita e selecione o cliente, imóvel, corretor, data e horários de início e fim.</p></article><article><h2>Como recuperar o acesso?</h2><p>Na tela de login, selecione Esqueceu sua senha? Informe o e-mail cadastrado. O link será enviado ao e-mail cadastrado quando o SMTP estiver configurado.</p></article></div></>}

export function NegociacaoDetalhe(){
 const {id}=useParams(); const {dados,alterar,atualizar}=useDados(); const {usuario}=useAuth(); const navegar=useNavigate();
 const item=dados.negociacoes.find(x=>x.id===Number(id)); const [status,setStatus]=useState(item?.status||"Aberta");
 if(!item)return <p className="vazio">Negociação não encontrada.</p>;
 const cliente=dados.clientes.find(x=>x.id===item.clienteId); const imovel=dados.imoveis.find(x=>x.id===item.imovelId); const propostas=dados.propostas.filter(x=>x.negociacaoId===item.id);
 async function salvar(){const motivo=prompt("Motivo da desistência");if(!motivo)return;try{await api(`/negociacoes/${item.id}/encerrar`,"POST",{motivo});await atualizar();navegar("/propostas")}catch(e){alert(e.message)}}
 return <><Cabecalho titulo="Detalhes da negociação" descricao="Acompanhe os dados do cliente, imóvel e propostas vinculadas." acoes={<><Link className="btn btn-outline" to="/propostas">← Voltar à listagem</Link></>}/><div className="dashboard-main-grid broker-grid"><article className="panel-card"><h2>Dados da negociação</h2><div className="detail-grid"><div><small>CLIENTE</small><strong>{cliente?.nome||"—"}</strong></div><div><small>IMÓVEL</small><strong>{imovel?.titulo||"—"}</strong></div><div><small>CORRETOR</small><strong>{nomeDe(dados.corretores,item.corretorId)}</strong></div><div><small>ABERTURA</small><strong>{dataHora(item.abertura)}</strong></div></div><p>Status: {item.status}</p>{["Aberta","Em negociação"].includes(item.status)&&<button className="btn btn-primary" onClick={salvar}>Registrar desistência</button>}</article><article className="panel-card"><h2>Propostas vinculadas</h2>{propostas.map(p=><div className="simple-record" key={p.id}><div><div><strong>{moeda(p.valor)}</strong><small>{p.tipo} · {dataHora(p.dataHora)}</small></div><Selo valor={p.status}/><Link className="table-action" to={`/propostas/${p.id}`}>Exibir</Link></div></div>)}{!propostas.length&&<p className="empty-state">Nenhuma proposta vinculada.</p>}</article></div></>;
}
