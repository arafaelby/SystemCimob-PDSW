import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useDados } from "../hooks/useDados";
import { useAuth } from "../hooks/useAuth";
import { Cabecalho, Campo, Selo, Tabela, nomeDe } from "../components/Interface";
import { dataHora, moeda, proximoId, registrarLog, emailValido } from "../utils/formatar";

export function Propostas(){
 const {dados,alterar}=useDados();
 const [aba,setAba]=useState("negociacoes");
 const [busca,setBusca]=useState("");
 const [filtroStatus,setFiltroStatus]=useState("Todas");
 function mudarStatus(id,status){alterar(base=>{const p=base.propostas.find(x=>x.id===id);if(p)p.status=status;});}
 function excluirNegociacao(item){if(!window.confirm("Excluir esta negociação e todas as propostas vinculadas a ela?"))return;alterar(base=>{base.negociacoes=base.negociacoes.filter(x=>x.id!==item.id);base.propostas=base.propostas.filter(x=>x.negociacaoId!==item.id);});}
 function excluirProposta(item){if(!window.confirm("Deseja realmente excluir esta proposta?"))return;alterar(base=>{base.propostas=base.propostas.filter(x=>x.id!==item.id);});}
 const negociacoes=dados.negociacoes.filter(n=>{
   const texto=`${nomeDe(dados.clientes,n.clienteId)} ${nomeDe(dados.imoveis,n.imovelId,"titulo")} ${nomeDe(dados.usuarios,n.corretorId)}`.toLowerCase();
   return texto.includes(busca.toLowerCase()) && (filtroStatus==="Todas"||n.status===filtroStatus);
 });
 const propostas=dados.propostas.filter(p=>{
   const n=dados.negociacoes.find(x=>x.id===p.negociacaoId);
   const texto=`${nomeDe(dados.clientes,n?.clienteId)} ${nomeDe(dados.imoveis,n?.imovelId,"titulo")} ${p.tipo}`.toLowerCase();
   return texto.includes(busca.toLowerCase()) && (filtroStatus==="Todas"||p.status===filtroStatus);
 });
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
   <div className="pn-summary"><span>{negociacoes.length} negociações</span><span>{dados.propostas.length} propostas registradas</span></div>
   <Tabela quantidade={negociacoes.length} vazia="Nenhuma negociação encontrada." colunas={["Data da negociação","Proposta atual","Cliente","Status","Imóvel","Corretor","Ações"]}>
    {negociacoes.map(n=>{
     const vinculadas=dados.propostas.filter(p=>p.negociacaoId===n.id).sort((a,b)=>new Date(b.dataHora)-new Date(a.dataHora));
     const atual=vinculadas[0];
     return <tr key={n.id}>
      <td>{dataHora(n.abertura)}</td><td>{atual?moeda(atual.valor):"—"}</td>
      <td>{nomeDe(dados.clientes,n.clienteId)}</td><td><Selo valor={n.status}/></td>
      <td>{nomeDe(dados.imoveis,n.imovelId,"titulo")}</td><td>{nomeDe(dados.usuarios,n.corretorId)}</td>
      <td className="pn-actions"><Link className="table-action" to={`/negociacoes/${n.id}`}>Exibir</Link><Link className="table-action" to={`/negociacoes/${n.id}/editar`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={()=>excluirNegociacao(n)}>Excluir</button></td>
     </tr>;
    })}
   </Tabela>
  </>:<>
   <div className="pn-summary"><span>{propostas.length} propostas encontradas</span><span>{dados.negociacoes.length} negociações no sistema</span></div>
   <Tabela quantidade={propostas.length} vazia="Nenhuma proposta encontrada." colunas={["Data","Proposta","Cliente","Status","Imóvel","Corretor","Ações"]}>
    {propostas.map(p=>{const n=dados.negociacoes.find(x=>x.id===p.negociacaoId);return <tr key={p.id}>
     <td>{dataHora(p.dataHora)}</td><td><strong>{moeda(p.valor)}</strong><small className="pn-subtext">{p.tipo}</small></td>
     <td>{nomeDe(dados.clientes,n?.clienteId)}</td><td><Selo valor={p.status}/></td>
     <td>{nomeDe(dados.imoveis,n?.imovelId,"titulo")}</td><td>{nomeDe(dados.usuarios,n?.corretorId)}</td>
     <td className="pn-actions"><Link className="table-action" to={`/propostas/${p.id}`}>Exibir</Link><Link className="table-action" to={`/propostas/${p.id}/editar`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={()=>excluirProposta(p)}>Excluir</button></td>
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
    <div><small>CORRETOR</small><strong>{nomeDe(dados.usuarios,negociacao?.corretorId)}</strong></div>
    <div><small>DATA</small><strong>{dataHora(proposta.dataHora)}</strong></div>
    <div><small>STATUS</small><strong><Selo valor={proposta.status}/></strong></div>
    <div className="pn-observation"><small>OBSERVAÇÕES</small><strong>{proposta.observacao||"—"}</strong></div>
   </div>
   <div className="grupo-botoes"><Link className="link-botao secundario" to="/propostas">Voltar</Link><Link className="link-botao" to={`/propostas/${proposta.id}/editar`}>Editar proposta</Link></div>
  </section>
 </>;
}

export function Usuarios(){
 const {dados,alterar}=useDados(); const {usuario}=useAuth(); const [busca,setBusca]=useState(""); const [perfil,setPerfil]=useState("Todos"); const [situacao,setSituacao]=useState("Todos");
 function excluir(u){if(usuario?.id===u.id){window.alert("Você não pode excluir o usuário que está utilizando no momento.");return;}const vinculos=dados.imoveis.some(x=>x.corretorId===u.id)||dados.clientes.some(x=>x.corretorId===u.id)||dados.visitas.some(x=>x.corretorId===u.id)||dados.negociacoes.some(x=>x.corretorId===u.id);if(vinculos){window.alert("Não é possível excluir este usuário porque existem registros vinculados a ele.");return;}if(!window.confirm(`Deseja realmente excluir o usuário ${u.nome}?`))return;alterar(base=>{base.usuarios=base.usuarios.filter(x=>x.id!==u.id);base.tokens=(base.tokens||[]).filter(x=>x.usuarioId!==u.id);});}
 const lista=dados.usuarios.filter(u=>`${u.nome} ${u.email}`.toLowerCase().includes(busca.toLowerCase())&&(perfil==="Todos"||u.perfil===perfil)&&(situacao==="Todos"||(situacao==="Ativo"?u.ativo:!u.ativo)));
 return <><Cabecalho titulo="Usuário" descricao="Gerencie os usuários e seus níveis de acesso." acoes={<Link className="link-botao" to="/usuarios/novo">+ Novo usuário</Link>}/><div className="toolbar"><input placeholder="⌕  Pesquisar por nome ou e-mail..." value={busca} onChange={e=>setBusca(e.target.value)}/><label>PERFIL <select value={perfil} onChange={e=>setPerfil(e.target.value)}><option>Todos</option><option>Administrador</option><option>Gerente</option><option>Corretor</option></select></label><label>SITUAÇÃO <select value={situacao} onChange={e=>setSituacao(e.target.value)}><option>Todos</option><option>Ativo</option><option>Inativo</option></select></label></div><Tabela quantidade={lista.length} vazia="Nenhum usuário encontrado." colunas={["Nome","E-mail","Perfil","Status","Ações"]}>{lista.map(u=><tr key={u.id}><td><strong>{u.nome}</strong></td><td>{u.email}</td><td>{u.perfil}</td><td><Selo valor={u.ativo?"Ativo":"Inativo"}/></td><td className="acoes-tabela"><Link className="table-action" to={`/usuarios/${u.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={()=>excluir(u)}>Excluir</button></td></tr>)}</Tabela></>;
}

export function UsuarioForm(){
 const {id}=useParams(); const {dados,alterar}=useDados(); const {usuario}=useAuth(); const navegar=useNavigate();
 const atual=dados.usuarios.find(x=>x.id===Number(id)); const [form,setForm]=useState(atual?{...atual}:{nome:"",email:"",senha:"",perfil:"Corretor",ativo:true}); const [erro,setErro]=useState("");
 if(id&&!atual)return <p className="vazio">Usuário não encontrado.</p>;
 function salvar(e){e.preventDefault();if(!form.nome.trim()||!form.email.trim()||(!atual&&form.senha.length<8)){setErro("Preencha os campos obrigatórios. A senha inicial deve ter pelo menos 8 caracteres.");return;}if(!emailValido(form.email)){setErro("Informe um e-mail válido.");return;}if(dados.usuarios.some(x=>x.email.toLowerCase()===form.email.toLowerCase()&&x.id!==atual?.id)){setErro("Este e-mail já está cadastrado.");return;}alterar(base=>{if(atual){const i=base.usuarios.findIndex(x=>x.id===atual.id);base.usuarios[i]={...base.usuarios[i],nome:form.nome,email:form.email,perfil:form.perfil,ativo:form.ativo};registrarLog(base,usuario,"USUARIO",atual.id,"UPDATE",`Atualizou o usuário ${form.nome}.`);}else{const novo={id:proximoId(base.usuarios),nome:form.nome,email:form.email,senha:form.senha,perfil:form.perfil,ativo:true,tentativasFalhas:0,bloqueadoAte:null,telefone:"",creci:""};base.usuarios.push(novo);registrarLog(base,usuario,"USUARIO",novo.id,"INSERT",`Cadastrou o usuário ${form.nome}.`);}});navegar("/usuarios");}
 return <><Cabecalho titulo={atual?"Editar usuário":"Novo usuário"} descricao="Configure os dados de acesso e o perfil do funcionário."/><form className="painel-bloco" onSubmit={salvar}>{erro&&<div className="auth-message">{erro}</div>}<div className="grade-form"><Campo rotulo="Nome completo"><input value={form.nome} onChange={e=>setForm({...form,nome:e.target.value})} required/></Campo><Campo rotulo="E-mail"><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></Campo>{!atual&&<Campo rotulo="Senha inicial"><input type="password" minLength={8} value={form.senha} onChange={e=>setForm({...form,senha:e.target.value})} required/></Campo>}<Campo rotulo="Perfil"><select value={form.perfil} onChange={e=>setForm({...form,perfil:e.target.value})}><option>Administrador</option><option>Gerente</option><option>Corretor</option></select></Campo>{atual&&<label className="check-linha"><input type="checkbox" checked={form.ativo} onChange={e=>setForm({...form,ativo:e.target.checked})}/> Usuário ativo</label>}</div><div className="grupo-botoes"><Link className="link-botao secundario" to="/usuarios">Cancelar</Link><button className="botao" type="submit">Salvar usuário</button></div></form></>;
}

export function Atendimentos(){
 const {dados}=useDados();
 return <><Cabecalho titulo="Atendimentos" descricao="Acompanhe os contatos e interações realizados com clientes."/><Tabela quantidade={(dados.atendimentos||[]).length} vazia="Nenhum atendimento registrado." colunas={["Data","Cliente","Canal","Imóvel relacionado","Descrição","Corretor"]}>{(dados.atendimentos||[]).map(a=><tr key={a.id}><td>{dataHora(a.dataHora)}</td><td>{nomeDe(dados.clientes,a.clienteId)}</td><td>{a.canal}</td><td>{nomeDe(dados.imoveis,a.imovelId,"titulo")}</td><td>{a.descricao}</td><td>{nomeDe(dados.usuarios,a.corretorId)}</td></tr>)}</Tabela></>;
}


export function Historico(){
 const {dados,alterar}=useDados();
 const lista=dados.historicosSituacao||[];
 const [periodoExclusao,setPeriodoExclusao]=useState("todo");

 function excluirHistorico(){
  const agora=Date.now();
  const limites={
   "24h":24*60*60*1000,
   "7d":7*24*60*60*1000,
   "30d":30*24*60*60*1000,
   "90d":90*24*60*60*1000
  };

  const registros=periodoExclusao==="todo"
   ? lista
   : lista.filter(x=>{
      const data=new Date(x.dataHora).getTime();
      return !Number.isNaN(data) && data>=agora-limites[periodoExclusao];
     });

  if(!registros.length){
   window.alert("Não há registros para excluir nesse período.");
   return;
  }

  const nomes={
   todo:"todo o histórico",
   "24h":"as últimas 24 horas",
   "7d":"os últimos 7 dias",
   "30d":"os últimos 30 dias",
   "90d":"os últimos 90 dias"
  };

  if(!window.confirm(`Deseja realmente excluir ${registros.length} registro(s) de ${nomes[periodoExclusao]}?`))return;

  const ids=new Set(registros.map(x=>x.id));

  alterar(base=>{
   base.historicosSituacao=(base.historicosSituacao||[]).filter(x=>!ids.has(x.id));
  });
 }

 return <>
  <Cabecalho
   titulo="Histórico"
   descricao="Consulte as alterações registradas nos imóveis e nas operações."
   acoes={
    <div className="historico-acoes">
     <button
      type="button"
      className="btn btn-outline"
      onClick={excluirHistorico}
     >
      Excluir:
     </button>

     <label>
      
      <select
       value={periodoExclusao}
       onChange={e=>setPeriodoExclusao(e.target.value)}
      >
       <option value="todo">Todo o período</option>
       <option value="24h">Últimas 24 horas</option>
       <option value="7d">Últimos 7 dias</option>
       <option value="30d">Últimos 30 dias</option>
       <option value="90d">Últimos 90 dias</option>
      </select>
     </label>
    </div>
   }
  />

  <Tabela
   quantidade={lista.length}
   vazia="Nenhuma alteração encontrada."
   colunas={["Data e hora","Imóvel","Situação anterior","Nova situação","Responsável"]}
  >
   {lista.map(x=><tr key={x.id}>
    <td>{dataHora(x.dataHora)}</td>
    <td>{nomeDe(dados.imoveis,x.imovelId,"titulo")}</td>
    <td>{x.anterior}</td>
    <td><Selo valor={x.nova}/></td>
    <td>{x.usuarioNome}</td>
   </tr>)}
  </Tabela>
 </>;
}

export function Auditoria(){const {dados}=useDados();const lista=dados.logs||dados.auditoria||[];return <><Cabecalho titulo="Auditoria e Logs" descricao="Registro de atividades e operações realizadas no sistema."/><Tabela quantidade={lista.length} vazia="Nenhum registro de auditoria disponível." colunas={["Data e hora","Usuário","Módulo","Ação","Descrição"]}>{lista.slice().reverse().map((x,i)=><tr key={x.id||i}><td>{dataHora(x.dataHora||x.criadoEm)}</td><td>{x.usuarioNome||x.usuario||"Sistema"}</td><td>{x.entidade||x.modulo||"—"}</td><td>{x.acao||x.operacao||"—"}</td><td>{x.descricao||x.detalhes||"—"}</td></tr>)}</Tabela></>}

export function Ajuda(){return <><Cabecalho titulo="Ajuda" descricao="Orientações para utilizar os módulos do SystemCImob." mostrarAtualizar={false}/><div className="ajuda"><article><h2>Como cadastrar um imóvel?</h2><p>Acesse Imóveis, selecione Novo imóvel, preencha os dados cadastrais, endereço, proprietário e corretor responsável. Você também pode adicionar uma imagem do imóvel antes de salvar.</p></article><article><h2>Como cadastrar um corretor?</h2><p>Acesse Corretores e clique em Novo corretor. Informe os dados pessoais, e-mail de acesso, senha inicial e CRECI.</p></article><article><h2>Como agendar uma visita?</h2><p>Acesse Visitas, clique em Nova visita e selecione o cliente, imóvel, corretor, data e horários de início e fim.</p></article><article><h2>Como recuperar o acesso?</h2><p>Na tela de login, selecione Esqueceu sua senha? Informe o e-mail cadastrado. Nesta versão demonstrativa, o link é exibido na própria tela, sem envio de e-mail real.</p></article></div></>}

export function NegociacaoDetalhe(){
 const {id}=useParams(); const {dados,alterar}=useDados(); const {usuario}=useAuth(); const navegar=useNavigate();
 const item=dados.negociacoes.find(x=>x.id===Number(id)); const [status,setStatus]=useState(item?.status||"Aberta");
 if(!item)return <p className="vazio">Negociação não encontrada.</p>;
 const cliente=dados.clientes.find(x=>x.id===item.clienteId); const imovel=dados.imoveis.find(x=>x.id===item.imovelId); const propostas=dados.propostas.filter(x=>x.negociacaoId===item.id);
 function salvar(){alterar(base=>{const n=base.negociacoes.find(x=>x.id===item.id);n.status=status;if(status==="Encerrada"||status==="Desistida")n.encerramento=new Date().toISOString();registrarLog(base,usuario,"NEGOCIACAO",item.id,"UPDATE",`Atualizou o status da negociação para ${status}.`);});navegar("/negociacoes");}
 return <><Cabecalho titulo="Detalhes da negociação" descricao="Acompanhe os dados do cliente, imóvel e propostas vinculadas." acoes={<><Link className="btn btn-outline" to="/propostas">← Voltar à listagem</Link><Link className="link-botao" to={`/negociacoes/${item.id}/editar`}>Editar negociação</Link></>}/><div className="dashboard-main-grid broker-grid"><article className="panel-card"><h2>Dados da negociação</h2><div className="detail-grid"><div><small>CLIENTE</small><strong>{cliente?.nome||"—"}</strong></div><div><small>IMÓVEL</small><strong>{imovel?.titulo||"—"}</strong></div><div><small>CORRETOR</small><strong>{nomeDe(dados.usuarios,item.corretorId)}</strong></div><div><small>ABERTURA</small><strong>{dataHora(item.abertura)}</strong></div></div><label className="campo" style={{marginTop:20}}>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option>Aberta</option><option>Em negociação</option><option>Encerrada</option><option>Desistida</option></select></label><button className="btn btn-primary" onClick={salvar}>Salvar status</button></article><article className="panel-card"><h2>Propostas vinculadas</h2>{propostas.map(p=><div className="simple-record" key={p.id}><div><div><strong>{moeda(p.valor)}</strong><small>{p.tipo} · {dataHora(p.dataHora)}</small></div><Selo valor={p.status}/><Link className="table-action" to={`/propostas/${p.id}`}>Exibir</Link></div></div>)}{!propostas.length&&<p className="empty-state">Nenhuma proposta vinculada.</p>}</article></div></>;
}
