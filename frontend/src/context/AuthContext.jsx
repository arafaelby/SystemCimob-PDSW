import { createContext, useContext, useEffect, useState } from "react";
import { useDados } from "./DadosContext";
import { dataHora, emailValido, proximoId, registrarLog, validarSenha } from "../utils/formatar";

const AuthContext = createContext(null);
const SESSAO = "systemcimob.sessao";
const MINUTOS_BLOQUEIO = 15;
const MINUTOS_TOKEN = 30;

export function ProvedorAuth({ children }) {
  const { dados, alterar } = useDados();
  const [usuarioId, setUsuarioId] = useState(() => {
    const salvo = sessionStorage.getItem(SESSAO);
    return salvo ? Number(salvo) : null;
  });

  const usuario = dados.usuarios.find((item) => item.id === usuarioId && item.ativo) ?? null;

  useEffect(() => {
    if (usuarioId && !usuario) {
      sessionStorage.removeItem(SESSAO);
      setUsuarioId(null);
    }
  }, [usuarioId, usuario]);

  function entrar(email, senha) {
    const encontrado = dados.usuarios.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (!encontrado || !encontrado.ativo) {
      alterar((base) => {
        registrarLog(base, null, "TENTATIVA_LOGIN", 0, "LOGIN", `Falha de login para ${email.trim()}.`);
      });
      return {
        ok: false,
        mensagem: encontrado && !encontrado.ativo
          ? "Esta conta está desativada. Procure o administrador."
          : "E-mail ou senha inválidos.",
      };
    }

    if (encontrado.bloqueadoAte && new Date(encontrado.bloqueadoAte) > new Date()) {
      return {
        ok: false,
        mensagem: `Conta bloqueada até ${dataHora(encontrado.bloqueadoAte)}. Durante o bloqueio, use a recuperação de senha.`,
      };
    }

    if (encontrado.senha !== senha) {
      const falhas = encontrado.tentativasFalhas + 1;
      alterar((base) => {
        const conta = base.usuarios.find((item) => item.id === encontrado.id);
        conta.tentativasFalhas = falhas;
        if (falhas >= 5) {
          conta.bloqueadoAte = new Date(Date.now() + MINUTOS_BLOQUEIO * 60 * 1000).toISOString();
        }
        registrarLog(base, conta, "TENTATIVA_LOGIN", conta.id, "LOGIN", "Tentativa de login inválida.");
      });
      if (falhas >= 5) {
        return {
          ok: false,
          mensagem: "Conta bloqueada por 15 minutos após 5 tentativas inválidas.",
        };
      }
      return {
        ok: false,
        mensagem: `E-mail ou senha inválidos. Restam ${5 - falhas} tentativa(s) antes do bloqueio.`,
      };
    }

    alterar((base) => {
      const conta = base.usuarios.find((item) => item.id === encontrado.id);
      conta.tentativasFalhas = 0;
      conta.bloqueadoAte = null;
      registrarLog(base, conta, "USUARIO", conta.id, "LOGIN", "Acesso ao sistema.");
    });
    sessionStorage.setItem(SESSAO, String(encontrado.id));
    setUsuarioId(encontrado.id);
    return { ok: true };
  }

  function sair() {
    sessionStorage.removeItem(SESSAO);
    setUsuarioId(null);
  }

  function solicitarRecuperacao(email) {
    if (!emailValido(email)) {
      return { ok: false, mensagem: "Informe um e-mail válido." };
    }
    const encontrado = dados.usuarios.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );
    let link = "";
    if (encontrado) {
      const token = crypto.randomUUID();
      alterar((base) => {
        base.tokens = base.tokens.filter((item) => item.usuarioId !== encontrado.id || item.usadoEm);
        base.tokens.push({
          token,
          usuarioId: encontrado.id,
          expiraEm: new Date(Date.now() + MINUTOS_TOKEN * 60 * 1000).toISOString(),
          usadoEm: null,
        });
        registrarLog(
          base,
          encontrado,
          "TOKEN_RECUPERACAO_SENHA",
          encontrado.id,
          "INSERT",
          "Solicitação de recuperação de senha.",
        );
      });
      link = `/redefinir-senha?token=${token}`;
    }
    return {
      ok: true,
      link,
      mensagem:
        "Se o e-mail estiver cadastrado, um link de uso único será enviado. Ele expira em 30 minutos.",
    };
  }

  function redefinirSenha(token, senha, confirmacao) {
    const erroSenha = validarSenha(senha);
    if (erroSenha) return { ok: false, mensagem: erroSenha };
    if (senha !== confirmacao) return { ok: false, mensagem: "A confirmação da senha não confere." };

    const registro = dados.tokens.find((item) => item.token === token);
    if (!registro || registro.usadoEm || new Date(registro.expiraEm) < new Date()) {
      return { ok: false, mensagem: "Este link é inválido ou já expirou. Solicite uma nova recuperação." };
    }

    alterar((base) => {
      const conta = base.usuarios.find((item) => item.id === registro.usuarioId);
      const tokenSalvo = base.tokens.find((item) => item.token === token);
      conta.senha = senha;
      conta.tentativasFalhas = 0;
      conta.bloqueadoAte = null;
      tokenSalvo.usadoEm = new Date().toISOString();
      registrarLog(base, conta, "USUARIO", conta.id, "UPDATE", "Senha redefinida pelo link de recuperação.");
    });
    return { ok: true, mensagem: "Senha redefinida. Use a nova senha para entrar." };
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, sair, solicitarRecuperacao, redefinirSenha }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth precisa estar dentro de ProvedorAuth.");
  return contexto;
}
