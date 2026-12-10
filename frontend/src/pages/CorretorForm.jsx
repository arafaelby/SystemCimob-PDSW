import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { dataHora, mascararTelefone, registrarLog, emailValido, telefoneValido } from "../utils/formatar";
import { Cabecalho, Campo, Selo } from "../components/Interface";

export function CorretorForm() {
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.usuarios.find((item) => item.id === Number(id) && item.perfil === "Corretor");
  const [form, setForm] = useState(atual ? { ...atual } : { nome: "", email: "", senha: "", creci: "", telefone: "", ativo: true });
  const [erro, setErro] = useState("");
  if (id && !atual) return <p className="vazio">Corretor não encontrado.</p>;
  const clientes = atual ? dados.clientes.filter((item) => item.corretorId === atual.id) : [];
  const visitas = atual ? dados.visitas.filter((item) => item.corretorId === atual.id) : [];

  function salvar(evento) {
    evento.preventDefault();
    if (!form.nome.trim() || !form.email.trim() || !form.creci.trim() || !form.telefone.trim() || (!atual && form.senha.length < 8)) {
      setErro("Preencha todos os campos. A senha inicial precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (!emailValido(form.email)) { setErro("Informe um e-mail válido."); return; }
    if (!telefoneValido(form.telefone)) { setErro("Informe um telefone válido com DDD."); return; }
    if (!atual && dados.usuarios.some((item) => item.email.toLowerCase() === form.email.toLowerCase())) {
      setErro("Este e-mail já está cadastrado.");
      return;
    }
    alterar((base) => {
      if (atual) {
        const indice = base.usuarios.findIndex((item) => item.id === atual.id);
        base.usuarios[indice] = { ...base.usuarios[indice], nome: form.nome, email: form.email, creci: form.creci, telefone: form.telefone, ativo: form.ativo };
        registrarLog(base, usuario, "CORRETOR", atual.id, "UPDATE", `Atualizou os dados de ${atual.nome}.`);
      } else {
        const novoId = Math.max(0, ...base.usuarios.map((item) => item.id)) + 1;
        base.usuarios.push({ id: novoId, nome: form.nome, email: form.email, senha: form.senha, perfil: "Corretor", ativo: true, telefone: form.telefone, creci: form.creci, tentativasFalhas: 0, bloqueadoAte: null });
        registrarLog(base, usuario, "CORRETOR", novoId, "INSERT", `Cadastrou o corretor ${form.nome}.`);
      }
    });
    navegar("/corretores");
  }

  return (
    <>
      <Cabecalho titulo={atual ? atual.nome : "Novo corretor"} descricao="Preencha os dados pessoais e profissionais do corretor." />
      <form className="painel-bloco" onSubmit={salvar}>
        {erro && <div className="auth-message">{erro}</div>}
        <div className="grade-form">
          <Campo rotulo="Nome completo"><input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required /></Campo>
          <Campo rotulo="E-mail de acesso"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Campo>
          {!atual && <Campo rotulo="Senha inicial"><input type="password" minLength={8} value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required /></Campo>}
          <Campo rotulo="CRECI"><input value={form.creci} onChange={(e) => setForm({ ...form, creci: e.target.value })} required /></Campo>
          <Campo rotulo="Telefone"><input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: mascararTelefone(e.target.value) })} required /></Campo>
          <label className="check-linha">
            <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />
            Corretor ativo
          </label>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">{atual ? "Salvar alterações" : "Cadastrar corretor"}</button>
          <Link className="link-botao secundario" to="/corretores">Voltar</Link>
        </div>
      </form>
      {atual && <section className="grade-duas" style={{ marginTop: 16 }}>
        <article className="painel-bloco">
          <h2>Clientes</h2>
          <ul className="lista-simples">
            {clientes.map((item) => <li key={item.id}><Link to={`/clientes/${item.id}`}>{item.nome}</Link><span>{item.origem}</span></li>)}
            {clientes.length === 0 ? <li>Nenhum cliente vinculado.</li> : null}
          </ul>
        </article>
        <article className="painel-bloco">
          <h2>Visitas</h2>
          <ul className="lista-simples">
            {visitas.map((item) => (
              <li key={item.id}>
                <span>{dataHora(item.inicio)}</span>
                <Selo valor={item.status} />
              </li>
            ))}
          </ul>
        </article>
      </section>}
    </>
  );
}
