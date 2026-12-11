
import {api} from "../services/api";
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
  FileText,
  Menu,
  X
} from "lucide-react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";


const ITENS = [
  {
    para: "/painel",
    rotulo: "Dashboard",
    icone: LayoutDashboard,
    todos: true
  },
  {
    para: "/imoveis",
    rotulo: "Imóveis",
    icone: House,
    todos: true
  },
  {
    para: "/usuarios",
    rotulo: "Usuário",
    icone: Users,
    perfis: ["Administrador"]
  },
  {
    para: "/proprietarios",
    rotulo: "Proprietários",
    icone: Building2,
    todos: true
  },
  {
    para: "/corretores",
    rotulo: "Corretores",
    icone: BriefcaseBusiness,
    perfis: ["Administrador", "Gerente"]
  },
  {
    para: "/clientes",
    rotulo: "Clientes",
    icone: UserRound,
    todos: true
  },
  {
    para: "/visitas",
    rotulo: "Visitas",
    icone: CalendarDays,
    todos: true
  },
  {
    para: "/propostas",
    rotulo: "Propostas e Negociações",
    icone: Handshake,
    todos: true
  },
  {
    para: "/historico",
    rotulo: "Histórico",
    icone: History,
    perfis: ["Administrador", "Gerente"]
  },
  {
    para: "/ajuda",
    rotulo: "Ajuda",
    icone: CircleHelp,
    todos: true
  },
  {
    para: "/auditoria",
    rotulo: "Auditoria e Logs",
    icone: ClipboardList,
    perfis: ["Administrador", "Gerente"]
  },
];


export function Layout() {
  const { usuario, sair } = useAuth();
  const {dados,atualizar}=useDados();
  async function ler(n){try{await api(`/notificacoes/${n.id_notificacao}/lida`,"PATCH");await atualizar()}catch(e){alert(e.message)}}
  
  const navegar = useNavigate();
  const local = useLocation();
  const [notificacoes, setNotificacoes] = useState(false);
  const [menuPerfil, setMenuPerfil] = useState(false);
  const [menuMobile, setMenuMobile] = useState(false);
  const visiveis = ITENS.filter((item) => item.todos || item.perfis?.includes(usuario.perfil));
  const tituloAtual = visiveis.find((item) => local.pathname === item.para || local.pathname.startsWith(item.para + "/"))?.rotulo || "SystemCImob";

  async function encerrar() { if(await sair()) navegar("/"); }

  return (
    <div className={`app-shell${menuMobile ? " sidebar-open" : ""}`}>
      {menuMobile ? <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setMenuMobile(false)} /> : null}
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="brand-symbol">
            <Building2 size={25} strokeWidth={1.8} />
          </span>
          <span><strong>SystemCImob</strong><small>IMOBILIÁRIA DIGITAL</small></span>
        </div>
        <nav className="side-nav" aria-label="Navegação principal">
          {visiveis.map((item) => (
            <NavLink key={item.para} to={item.para} end={item.para === "/painel"} onClick={() => setMenuMobile(false)} className={({ isActive }) => isActive ? "side-link active" : "side-link"}>
              <span  className="side-icon"><item.icone size={19} strokeWidth={1.8}/></span><span>{item.rotulo}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="profile-summary" onClick={() => setMenuPerfil((v) => !v)}>
            <span className="avatar">{usuario.nome.split(" ").map((p) => p[0]).slice(0,2).join("").toUpperCase()}</span>
            <span className="profile-text"><strong>{usuario.nome}</strong><small>{usuario.perfil}</small></span>
            <span className="profile-chevron">⌄</span>
          </button>
          {menuPerfil && <div className="profile-menu"><button onClick={encerrar}>Sair do sistema</button></div>}
          <button className="logout-link" onClick={encerrar}><span>⇥</span> Sair</button>
        </div>
      </aside>

      <div className="workspace">
        <header className="workspace-topbar">
          <button className="mobile-menu-button" aria-label={menuMobile ? "Fechar menu" : "Abrir menu"} onClick={() => setMenuMobile(v => !v)}>{menuMobile ? <X size={22}/> : <Menu size={22}/>}</button>
          <div className="mobile-brand">
            <span className="brand-symbol">
              <Building2 size={23} strokeWidth={1.8} />
            </span>
            <strong>SystemCImob</strong>
          </div>
          <div className="topbar-context"><strong>{tituloAtual}</strong><span>Gestão imobiliária integrada</span></div>
          <div className="topbar-actions">
           <button
            className="icon-button"
            title="Notificações"
            onClick={() => setNotificacoes((v) => !v)}
          >
            <Bell size={20} strokeWidth={1.8} />
            {dados.notificacoes.some(n=>!n.lida_em)&&<i />}
          </button>
            {notificacoes && <div className="notification-popover"><strong>Notificações</strong>{!dados.notificacoes.length&&<p>Nenhuma notificação.</p>}{dados.notificacoes.map(n=><div key={n.id_notificacao}><p>{n.mensagem}</p>{!n.lida_em&&<button onClick={()=>ler(n)}>Marcar como lida</button>}</div>)}</div>}
            <button className="top-user" onClick={() => setMenuPerfil((v) => !v)}><span className="avatar small">{usuario.nome.slice(0,1)}</span></button>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
