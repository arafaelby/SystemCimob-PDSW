import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Layout } from "../components/Layout";
import { Login } from "../pages/Login";
import { RecuperarSenha } from "../pages/RecuperarSenha";
import { RedefinirSenha } from "../pages/RedefinirSenha";
import { Painel } from "../pages/Painel";
import { Imoveis } from "../pages/Imoveis";
import { ImovelForm } from "../pages/ImovelForm";
import { Proprietarios } from "../pages/Proprietarios";
import { ProprietarioForm } from "../pages/ProprietarioForm";
import { Corretores } from "../pages/Corretores";
import { CorretorForm } from "../pages/CorretorForm";
import { Clientes } from "../pages/Clientes";
import { ClienteForm } from "../pages/ClienteForm";
import { Visitas } from "../pages/Visitas";
import { VisitaForm } from "../pages/VisitaForm";
import { Negociacoes } from "../pages/Negociacoes";
import { NegociacaoForm } from "../pages/NegociacaoForm";
import { PropostaForm } from "../pages/PropostaForm";
import { Propostas, Usuarios, UsuarioForm, Atendimentos, Historico, Auditoria, Ajuda, NegociacaoDetalhe, PropostaDetalhe } from "../pages/Modulos";

function Acesso({ children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/" replace />;
  return children;
}

function Visitante({ children }) {
  const { usuario } = useAuth();
  if (usuario) return <Navigate to="/painel" replace />;
  return children;
}

function Perfis({ perfis, children }) {
  const { usuario } = useAuth();
  if (!perfis.includes(usuario.perfil)) return <Navigate to="/painel" replace />;
  return children;
}

export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<Visitante><Login /></Visitante>} />
      <Route path="/recuperar-senha" element={<Visitante><RecuperarSenha /></Visitante>} />
      <Route path="/redefinir-senha" element={<RedefinirSenha />} />
      <Route element={<Acesso><Layout /></Acesso>}>
        <Route path="/painel" element={<Painel />} />
        <Route path="/imoveis" element={<Imoveis />} />
        <Route path="/imoveis/novo" element={<ImovelForm />} />
        <Route path="/imoveis/:id" element={<ImovelForm />} />
        <Route path="/proprietarios" element={<Proprietarios />} />
        <Route path="/proprietarios/novo" element={<ProprietarioForm />} />
        <Route path="/proprietarios/:id" element={<ProprietarioForm />} />
        <Route path="/corretores" element={<Perfis perfis={["Administrador", "Gerente"]}><Corretores /></Perfis>} />
        <Route path="/corretores/novo" element={<Perfis perfis={["Administrador", "Gerente"]}><CorretorForm /></Perfis>} />
        <Route path="/corretores/:id" element={<Perfis perfis={["Administrador", "Gerente"]}><CorretorForm /></Perfis>} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/clientes/novo" element={<ClienteForm />} />
        <Route path="/clientes/:id" element={<ClienteForm />} />
        <Route path="/visitas" element={<Visitas />} />
        <Route path="/visitas/nova" element={<VisitaForm />} />
        <Route path="/visitas/:id" element={<VisitaForm />} />
        <Route path="/negociacoes" element={<Negociacoes />} />
        <Route path="/negociacoes/:id/editar" element={<NegociacaoForm />} />
        <Route path="/negociacoes/:id" element={<NegociacaoDetalhe />} />
        <Route path="/propostas" element={<Propostas />} />
        <Route path="/propostas/nova" element={<PropostaForm />} />
        <Route path="/propostas/:id/editar" element={<PropostaForm />} />
        <Route path="/propostas/:id" element={<PropostaDetalhe />} />
        <Route path="/usuarios" element={<Perfis perfis={["Administrador"]}><Usuarios /></Perfis>} />
        <Route path="/usuarios/novo" element={<Perfis perfis={["Administrador"]}><UsuarioForm /></Perfis>} />
        <Route path="/usuarios/:id" element={<Perfis perfis={["Administrador"]}><UsuarioForm /></Perfis>} />
        <Route path="/atendimentos" element={<Atendimentos />} />
        <Route path="/historico" element={<Perfis perfis={["Administrador", "Gerente"]}><Historico /></Perfis>} />
        <Route path="/auditoria" element={<Perfis perfis={["Administrador", "Gerente"]}><Auditoria /></Perfis>} />
        <Route path="/ajuda" element={<Ajuda />} />
        <Route path="/negociacoes/nova" element={<NegociacaoForm />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
