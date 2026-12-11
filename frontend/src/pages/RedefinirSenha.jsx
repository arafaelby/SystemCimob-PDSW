import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function RedefinirSenha() {
  const { redefinirSenha } = useAuth();
  const [parametros] = useSearchParams();
  const token = parametros.get("token") || "";
  const [senha,setSenha] = useState("");
  const [confirmacao,setConfirmacao] = useState("");
  const [mostrar,setMostrar] = useState(false);
  const [resultado,setResultado] = useState(null);
  async function enviar(evento){evento.preventDefault();setResultado(await redefinirSenha(token,senha,confirmacao));}
  return <div className="auth-page">
    <header className="auth-topbar"><Link className="auth-brand" to="/"><span className="auth-brand-mark">▣</span>SystemCImob</Link><span className="auth-support">ⓘ &nbsp;Suporte técnico</span></header>
    <main className="auth-center"><section className="auth-card auth-reset-card">
      <aside className="auth-info auth-reset-info"><div><div className="auth-info-brand"><span className="auth-brand-mark">▣</span>SystemCImob</div><h1>Redefinir senha!</h1><p>Digite sua nova senha abaixo para recuperar o acesso à sua conta.</p></div><div className="auth-password-note">♙ &nbsp;Sua senha deve ter no mínimo 8 caracteres</div></aside>
      <section className="auth-form-panel"><form className="auth-form-inner" onSubmit={enviar}><h2>Nova senha</h2><p>Crie uma combinação forte e segura</p>{resultado&&<div className={resultado.ok?"auth-message ok":"auth-message"}>{resultado.mensagem}</div>}
        <label className="auth-input-label" htmlFor="nova-senha">♙ &nbsp;Nova senha</label><input id="nova-senha" className="auth-input" type={mostrar?"text":"password"} placeholder="Mínimo de 8 caracteres" value={senha} onChange={(e)=>setSenha(e.target.value)} required minLength={8}/>
        <label className="auth-input-label" htmlFor="confirmar-senha">♙ &nbsp;Confirmar nova senha</label><input id="confirmar-senha" className="auth-input" type={mostrar?"text":"password"} placeholder="Digite novamente sua senha" value={confirmacao} onChange={(e)=>setConfirmacao(e.target.value)} required minLength={8}/>
        <label className="check-linha" style={{marginTop:-8,marginBottom:18}}><input type="checkbox" checked={mostrar} onChange={(e)=>setMostrar(e.target.checked)}/> Mostrar senhas</label>
        <button className="auth-submit" type="submit" disabled={resultado?.ok}>Salvar nova senha</button><Link className="auth-back" to="/">Voltar para o login</Link>
      </form></section>
    </section></main><footer className="auth-footer"><span>© 2025 SystemCImob - Plataforma para Gestão Imobiliária. Todos os direitos reservados.</span><span>Termos de Uso　 •　 Privacidade</span></footer>
  </div>;
}
