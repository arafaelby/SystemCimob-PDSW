import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { mascararDocumento, mascararTelefone, proximoId, registrarLog, cpfValido, cnpjValido, emailValido, telefoneValido, somenteDigitos } from "../utils/formatar";
import { Cabecalho, Campo, Selo } from "../components/Interface";

const VAZIO = { nome: "", documento: "", email: "", telefone: "", ativo: true };

export function ProprietarioForm() {
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.proprietarios.find((item) => item.id === Number(id));
  const [form, setForm] = useState(atual || VAZIO);
  const imoveis = dados.imoveis.filter((item) => item.proprietarioId === atual?.id);

  function salvar(evento) {
    evento.preventDefault();
    const documentoValido = somenteDigitos(form.documento).length === 11 ? cpfValido(form.documento) : cnpjValido(form.documento);
    if (!documentoValido) { window.alert("Informe um CPF ou CNPJ válido."); return; }
    if (form.email.trim() && !emailValido(form.email)) { window.alert("Informe um e-mail válido."); return; }
    if (!telefoneValido(form.telefone)) { window.alert("Informe um telefone válido com DDD."); return; }
    alterar((base) => {
      if (atual) {
        const indice = base.proprietarios.findIndex((item) => item.id === atual.id);
        base.proprietarios[indice] = { ...form, id: atual.id };
        registrarLog(base, usuario, "PROPRIETARIO", atual.id, "UPDATE", `Atualizou o proprietário ${form.nome}.`);
      } else {
        const novoId = proximoId(base.proprietarios);
        base.proprietarios.unshift({ ...form, id: novoId, ativo: true });
        registrarLog(base, usuario, "PROPRIETARIO", novoId, "INSERT", `Cadastrou o proprietário ${form.nome}.`);
      }
    });
    navegar("/proprietarios");
  }

  return (
    <>
      <Cabecalho titulo={atual ? "Editar proprietário" : "Cadastrar proprietário"} descricao="Identificação e contato para vínculo com os imóveis." />
      <form className="painel-bloco" onSubmit={salvar}>
        <div className="grade-form">
          <Campo rotulo="Nome ou razão social"><input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required /></Campo>
          <Campo rotulo="CPF ou CNPJ"><input value={form.documento} onChange={(e) => setForm({ ...form, documento: mascararDocumento(e.target.value) })} required /></Campo>
          <Campo rotulo="E-mail"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Campo>
          <Campo rotulo="Telefone"><input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: mascararTelefone(e.target.value) })} required /></Campo>
          {atual ? (
            <label className="check-linha">
              <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} />
              Cadastro ativo
            </label>
          ) : null}
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">Salvar</button>
          <Link className="link-botao secundario" to="/proprietarios">Cancelar</Link>
        </div>
      </form>
      {atual ? (
        <article className="painel-bloco" style={{ marginTop: 16 }}>
          <h2>Imóveis deste proprietário</h2>
          {imoveis.length === 0 ? <p>Nenhum imóvel associado.</p> : (
            <ul className="lista-simples">
              {imoveis.map((imovel) => (
                <li key={imovel.id}>
                  <Link to={`/imoveis/${imovel.id}`}>{imovel.titulo}</Link>
                  <Selo valor={imovel.situacao} />
                </li>
              ))}
            </ul>
          )}
        </article>
      ) : null}
    </>
  );
}
