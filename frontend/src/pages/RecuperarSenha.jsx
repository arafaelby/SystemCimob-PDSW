import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function RecuperarSenha() {
  const { solicitarRecuperacao } = useAuth();
  const [email, setEmail] = useState("");
  const [resultado, setResultado] = useState(null);
  function enviar(evento) { evento.preventDefault(); setResultado(solicitarRecuperacao(email)); }
  return <div className="auth-page">
    <header className="auth-topbar"><Link className="auth-brand" to="/"><span className="auth-brand-mark">▣</span>SystemCImob</Link><span className="auth-support">ⓘ &nbsp;Suporte técnico</span></header>
    <main className="auth-center"><section className="auth-card">
      <aside className="auth-info"><div><span className="auth-pill">● &nbsp;GESTÃO IMOBILIÁRIA INTEGRADA</span><div className="auth-info-brand"><span className="auth-brand-mark">⚿</span>SystemCImob</div><h1>Recuperação</h1><p>Esqueceu sua senha? Informe seu e-mail cadastrado para receber um link de recuperação.</p></div><div className="auth-security"><span>♧ &nbsp;Conexão Criptografada</span><span>•</span><span>♙ &nbsp;Ambiente Seguro</span></div></aside>
      <section className="auth-form-panel"><form className="auth-form-inner" onSubmit={enviar}><h2>Recuperar senha</h2><p>Enviaremos as orientações para redefinir o seu acesso.</p>
        {resultado && <div className={resultado.ok ? "auth-message ok" : "auth-message"}>{resultado.mensagem}{resultado.link && <div>Link de demonstração: <Link to={resultado.link} className="link-demo">Abrir redefinição de senha</Link></div>}</div>}
        <label className="auth-input-label" htmlFor="email-recuperacao">✉ &nbsp;E-mail</label><input id="email-recuperacao" className="auth-input" type="email" placeholder="Digite seu e-mail" value={email} onChange={(e)=>setEmail(e.target.value)} required />
        <button className="auth-submit" type="submit">Enviar link de recuperação &nbsp; →</button><Link className="auth-back" to="/">← &nbsp;Voltar para o login</Link>
      </form></section>
    </section></main><footer className="auth-footer"><span>© 2025 SystemCImob - Plataforma para Gestão Imobiliária. Todos os direitos reservados.</span><span>Termos de Uso　 •　 Privacidade</span></footer>
  </div>;
}
