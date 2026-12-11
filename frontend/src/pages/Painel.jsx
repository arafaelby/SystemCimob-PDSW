import {useState} from "react";
import {
  LayoutDashboard,
  House,
  Users,
  UserRound,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Handshake,
  History,
  CircleHelp,
  ClipboardList,
  Bell,
  CalendarCheck,
  FileText
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { dataHora, moeda } from "../utils/formatar";
import { Selo, nomeDe } from "../components/Interface";

const corStatus = ["#4b2c24", "#9b725e", "#2b1713", "#c8b9a7"];

export function Painel() {
  const { usuario } = useAuth();
  const { dados, erro, carregando } = useDados();
  if (carregando) return <p>Carregando indicadores...</p>;
  if (erro) return <p role="alert">{erro}</p>;
  if (usuario.perfil === "Corretor") return <InicioCorretor usuario={usuario} dados={dados} />;
  return <PainelGerencial usuario={usuario} dados={dados} />;
}

function PainelGerencial({ usuario, dados: todos }) {
  const [periodo,setPeriodo]=useState('todos');
  const corte=Date.now()-Number(periodo)*86400000;
  const dentro=d=>periodo==='todos'||(new Date(d).getTime()>=corte && new Date(d).getTime()<=Date.now());
  const dados={...todos,imoveis:todos.imoveis.filter(x=>dentro(x.criado_em)),visitas:todos.visitas.filter(x=>dentro(x.criado_em)),propostas:todos.propostas.filter(x=>dentro(x.dataHora)),negociacoes:todos.negociacoes.filter(x=>dentro(x.abertura))};
  const indicadores = [
  ["IMÓVEIS DISPONÍVEIS", dados.imoveis.filter((x) => x.situacao === "Disponível").length, <House size={22} strokeWidth={1.8} />],
  ["VISITAS AGENDADAS", dados.visitas.filter((x) => x.status === "Agendada").length, <CalendarDays size={22} strokeWidth={1.8} />],
  ["VISITAS REALIZADAS", dados.visitas.filter((x) => x.status === "Realizada").length, <CalendarCheck size={22} strokeWidth={1.8} />],
  ["PROPOSTAS PENDENTES", dados.propostas.filter((x) => ["Pendente", "Em negociação"].includes(x.status)).length, <FileText size={22} strokeWidth={1.8} />],
  ["NEGOCIAÇÕES EM ANDAMENTO", dados.negociacoes.filter((x) => ["Aberta", "Em negociação"].includes(x.status)).length, <Handshake size={22} strokeWidth={1.8} />],
];
  const situacoes = ["Disponível", "Reservado", "Vendido", "Alugado"].map((s) => ({ nome: s, total: dados.imoveis.filter((x) => x.situacao === s).length }));
  const totalImoveis = situacoes.reduce((a, x) => a + x.total, 0) || 1;
  const percentuais = situacoes.map((x) => x.total / totalImoveis * 100);
  const gradiente = `conic-gradient(${corStatus[0]} 0 ${percentuais[0]}%, ${corStatus[1]} ${percentuais[0]}% ${percentuais[0]+percentuais[1]}%, ${corStatus[2]} ${percentuais[0]+percentuais[1]}% ${percentuais[0]+percentuais[1]+percentuais[2]}%, ${corStatus[3]} ${percentuais[0]+percentuais[1]+percentuais[2]}% 100%)`;
  const propostas = [...dados.propostas].sort((a,b) => new Date(b.dataHora)-new Date(a.dataHora)).slice(0,4);
  const visitas = [...todos.visitas].filter((x) => x.status === "Agendada" && new Date(x.inicio)>=new Date()).sort((a,b) => new Date(a.inicio)-new Date(b.inicio)).slice(0,5);
  const abertas = dados.negociacoes.filter((x) => ["Aberta", "Em negociação"].includes(x.status)).length;
  const encerradas = dados.negociacoes.filter((x) => x.status === "Encerrada").length;

  return <>
    <div className="dashboard-heading">
      <div><h1>Dashboard</h1><p>Olá, {usuario.nome.split(" ")[0]}! Bem-vindo ao painel de gestão.</p></div>
      <div className="dashboard-controls"><button className="btn btn-outline" onClick={() => window.location.reload()}>⟳ &nbsp;Atualizar</button><label>Período: <select value={periodo} onChange={e=>setPeriodo(e.target.value)}><option value="todos">Todos os períodos</option>{[7,30,90].map(n=><option key={n} value={n}>Últimos {n} dias</option>)}</select></label></div>
    </div>
    <section className="metric-grid">
      {indicadores.map(([label, value, icon]) => <article className="metric-card" key={label}><span className="metric-icon">{icon}</span><div><small>{label}</small><strong>{String(value).padStart(2,"0")}</strong></div></article>)}
    </section>
    <section className="dashboard-main-grid">
      <article className="panel-card property-chart-card">
        <div className="panel-title"><h2>Situação dos imóveis</h2><span className="subtle-tag">{periodo==='todos'?'Geral':`${periodo} dias`}</span></div>
        <div className="donut-layout"><div className="donut-chart" style={{background:gradiente}}><div><strong>{dados.imoveis.length}</strong><small>TOTAL</small></div></div><div className="chart-legend">{situacoes.map((x,i)=><div className="legend-row" key={x.nome}><i style={{background:corStatus[i]}}/><span>{x.nome}</span><small>{Math.round(x.total/totalImoveis*100)}% ({x.total})</small></div>)}</div></div>
      </article>
      <article className="panel-card deals-chart-card">
        <div className="panel-title"><h2>Negociações</h2><span className="subtle-tag">{periodo==='todos'?'Geral':`${periodo} dias`}</span></div>
        <div className="bar-chart"><div className="bar-axis"><span>{Math.max(1,abertas,encerradas)}</span><span>0</span></div><div className="bar-plot"><div className="bar-column"><div className="bar-fill primary" style={{height:`${100*abertas/Math.max(1,abertas,encerradas)}%`}}/><small>Em andamento</small></div><div className="bar-column"><div className="bar-fill muted" style={{height:`${100*encerradas/Math.max(1,abertas,encerradas)}%`}}/><small>Concluídas</small></div></div></div>
        <p className="chart-footnote">Total acumulado no ciclo: <strong>{dados.negociacoes.length} negociações</strong></p>
      </article>
      <aside className="panel-card recent-proposals"><div className="panel-title"><div><h2>Propostas recentes</h2><p>Últimas manifestações</p></div><span className="total-badge">Total: {dados.propostas.length}</span></div>
        {propostas.map((p)=>{const neg=todos.negociacoes.find((n)=>n.id===p.negociacaoId); const im=todos.imoveis.find((i)=>i.id===neg?.imovelId); const cliente=dados.clientes.find((c)=>c.id===neg?.clienteId); return <div className="proposal-mini" key={p.id}><strong>{cliente?.nome || "Cliente"}</strong><span>{im?.titulo || "Imóvel"}</span><b>{moeda(p.valor)}</b><div><small>{p.tipo}</small><Selo valor={p.status}/></div></div>})}
        <Link className="panel-more" to="/propostas">Visualizar todas as propostas →</Link>
      </aside>
      <article className="panel-card upcoming-visits"><div className="panel-title"><div><h2>Próximas visitas</h2><p>Compromissos agendados para os próximos dias</p></div><Link to="/visitas">Ver calendário completo ›</Link></div>
        <div className="table-wrap"><table className="data-table"><thead><tr><th>CLIENTE</th><th>IMÓVEL</th><th>CORRETOR</th><th>DATA E HORÁRIO</th><th>STATUS</th></tr></thead><tbody>{visitas.map((v)=> <tr key={v.id}><td><span className="person-cell"><i>{nomeDe(dados.clientes,v.clienteId).split(" ").map(x=>x[0]).slice(0,2).join("")}</i>{nomeDe(dados.clientes,v.clienteId)}</span></td><td>{nomeDe(todos.imoveis,v.imovelId,"titulo")}</td><td>{nomeDe(dados.corretores,v.corretorId)}</td><td>{dataHora(v.inicio)}</td><td><Selo valor={v.status}/></td></tr>)}</tbody></table>{!visitas.length && <p className="empty-state">Nenhuma visita agendada.</p>}</div>
      </article>
    </section>
  </>;
}

function InicioCorretor({ usuario, dados }) {
  const visitas = dados.visitas.filter((x)=>x.corretorId===dados.corretores.find(c=>c.usuarioId===usuario.id)?.id);
  const clientes = dados.clientes.filter((x)=>x.corretorId===dados.corretores.find(c=>c.usuarioId===usuario.id)?.id);
  const imoveis = dados.imoveis.filter((x)=>x.corretorId===dados.corretores.find(c=>c.usuarioId===usuario.id)?.id);
  const negociacoes = dados.negociacoes.filter((x)=>x.corretorId===dados.corretores.find(c=>c.usuarioId===usuario.id)?.id && x.status!=="Encerrada" && x.status!=="Desistida");
  return <><div className="dashboard-heading"><div><h1>Inicial</h1><p>Olá, {usuario.nome.split(" ")[0]}! Acompanhe sua carteira e seus atendimentos.</p></div><Link className="btn btn-primary" to="/visitas/nova">+ Agendar visita</Link></div><section className="metric-grid four">{[["IMÓVEIS NA CARTEIRA",imoveis.length,<Building2 size={23} strokeWidth={1.8}/>],["CLIENTES ATIVOS",clientes.length,<UserRound size={23} strokeWidth={1.8}/>],["VISITAS AGENDADAS",visitas.filter(x=>x.status==="Agendada").length,<CalendarDays size={23} strokeWidth={1.8}/>],["NEGOCIAÇÕES ABERTAS",negociacoes.length,<Handshake size={23} strokeWidth={1.8}/> ]].map(([l,v,i])=><article className="metric-card" key={l}><span className="metric-icon">{i}</span><div><small>{l}</small><strong>{v}</strong></div></article>)}</section><section className="dashboard-main-grid broker-grid"><article className="panel-card upcoming-visits"><div className="panel-title"><h2>Minhas visitas</h2><Link to="/visitas">Ver todas →</Link></div>{visitas.map(v=><div className="simple-record" key={v.id}><div><strong>{nomeDe(dados.clientes,v.clienteId)}</strong><small>{nomeDe(dados.imoveis,v.imovelId,"titulo")} · {dataHora(v.inicio)}</small></div><Selo valor={v.status}/></div>)}</article><article className="panel-card"><div className="panel-title"><h2>Minha carteira</h2><Link to="/imoveis">Ver imóveis →</Link></div>{imoveis.map(i=><div className="simple-record" key={i.id}><div><strong>{i.titulo}</strong><small>{i.endereco.bairro}</small></div><b>{moeda(i.valor)}</b></div>)}</article></section></>;
}
