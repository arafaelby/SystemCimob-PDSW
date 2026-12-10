
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const CONTAS = [
  ["Administrador", "ana.admin@systemcimob.local", "Admin@123"],
  ["Gerente", "bruno.gerente@systemcimob.local", "Gerente@123"],
  ["Corretor", "carla.corretor@systemcimob.local", "Corretor@123"],
];

function Icone({ tipo }) {
  const caminhos = {
    usuario: <><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    cadeado: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    olho: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    casa: <><path d="m3 11 9-8 9 8v10H3Z" /><path d="M9 21v-7h6v7" /></>,
    ajuda: <><circle cx="12" cy="12" r="10" /><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1.2 1.1-1.8 1.5-1.8 3.2" /><path d="M12 17.5h.01" /></>
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {caminhos[tipo]}
    </svg>
  );
}

export function Login() {
  const { entrar } = useAuth();
  const navegar = useNavigate();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mensagem, setMensagem] = useState("");

  function enviar(evento) {
    evento.preventDefault();

    const resultado = entrar(email, senha);

    if (resultado.ok) {
      navegar("/painel");
    } else {
      setMensagem(resultado.mensagem);
    }
  }

  return (
    <main className="login-v2">
      <section className="login-card">

        <aside className="login-marca">
          <div className="login-selo">
            <span>◇</span> Plataforma Imobiliária
          </div>
          <div className="login-icone-casa">
            <img
              src="/logo-systemcimob.png"
              alt="Logo SystemCImob"
            />
          </div>
            
            <div className="login-nome">
              system<strong>CImob</strong>
            </div>

            <span className="login-subtitulo">
              SISTEMA IMOBILIÁRIO
            </span>

            <div className="login-linha" />

            <p>
              Conectando pessoas
              <br />
              ao seu próximo imóvel.
            </p>

          <footer className="login-rodape">
            <span>◈ &nbsp; Acesso restrito e monitorado</span>
            <span>V2.4</span>
          </footer>
        </aside>

        <section className="login-formulario">
          <div className="login-conteudo">

            <header>
              <h1>Bem-vindo de volta!</h1>
              <p>Acesse sua conta para continuar</p>
            </header>

            <form onSubmit={enviar}>
              {mensagem && (
                <div className="login-erro">{mensagem}</div>
              )}

              <label className="login-campo">
                <span>E-mail</span>
                <div className="login-input">
                  <Icone tipo="usuario" />
                  <input
                    type="email"
                    placeholder="Usuário ou e-mail"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setMensagem("");
                    }}
                    required
                    autoComplete="username"
                  />
                </div>
              </label>

              <label className="login-campo">
                <span>Senha</span>
                <div className="login-input">
                  <Icone tipo="cadeado" />
                  <input
                    type={mostrarSenha ? "text" : "password"}
                    placeholder="Senha"
                    value={senha}
                    onChange={(e) => {
                      setSenha(e.target.value);
                      setMensagem("");
                    }}
                    required
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="login-olho"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  >
                    <Icone tipo="olho" />
                  </button>
                </div>
              </label>

              <div className="login-esqueci">
                <Link to="/recuperar-senha">
                  Esqueceu sua senha?
                </Link>
              </div>

              <button className="login-entrar" type="submit">
                Entrar
              </button>
            </form>
            
          <div className="login-contas">
            <p>Contas de demonstração para a apresentação:</p>

            {CONTAS.map(([perfil, conta, senhaConta]) => (
              <button
                key={conta}
                type="button"
                onClick={() => {
                  setEmail(conta);
                  setSenha(senhaConta);
                  setMensagem("");
                }}
              >
                <strong>{perfil}</strong>
                <small>{conta} · {senhaConta}</small>
              </button>
            ))}
          </div>

            <div className="login-separador">
              <span>ou</span>
            </div>

            <div className="login-ajuda">
              <Icone tipo="ajuda" />
              <span>Precisa de ajuda?</span>
            </div>

          </div>
        </section>

      </section>
    </main>
  );
}