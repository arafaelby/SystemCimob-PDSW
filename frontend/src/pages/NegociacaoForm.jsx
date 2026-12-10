import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { proximoId, registrarLog } from "../utils/formatar";
import { Cabecalho, Campo } from "../components/Interface";

export function NegociacaoForm() {
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.negociacoes.find((item) => item.id === Number(id));
  const [form, setForm] = useState(() => atual ? { clienteId: String(atual.clienteId), imovelId: String(atual.imovelId), corretorId: String(atual.corretorId) } : {
    clienteId: "", imovelId: "", corretorId: usuario.perfil === "Corretor" ? String(usuario.id) : "",
  });
  const [erro, setErro] = useState("");
  const imoveis = dados.imoveis.filter((item) => item.situacao === "Disponível" || item.situacao === "Reservado");
  const corretores = dados.usuarios.filter((item) => item.perfil === "Corretor" && item.ativo);

  if (id && !atual) return <p className="vazio">Negociação não encontrada.</p>;

  function salvar(evento) {
    evento.preventDefault();
    const imovel = dados.imoveis.find((item) => item.id === Number(form.imovelId));
    if (!imovel || imovel.situacao === "Vendido" || imovel.situacao === "Alugado") {
      setErro("Imóvel vendido ou alugado não entra em nova negociação.");
      return;
    }
    alterar((base) => {
      if (atual) {
        const registro = base.negociacoes.find((item) => item.id === atual.id);
        Object.assign(registro, { clienteId: Number(form.clienteId), imovelId: Number(form.imovelId), corretorId: Number(form.corretorId) });
        registrarLog(base, usuario, "NEGOCIACAO", atual.id, "UPDATE", `Atualizou a negociação do imóvel ${imovel.titulo}.`);
      } else {
        const novoId = proximoId(base.negociacoes);
        base.negociacoes.unshift({ id: novoId, clienteId: Number(form.clienteId), imovelId: Number(form.imovelId), corretorId: Number(form.corretorId), status: "Aberta", abertura: new Date().toISOString(), encerramento: null, motivo: "" });
        registrarLog(base, usuario, "NEGOCIACAO", novoId, "INSERT", `Abriu negociação do imóvel ${imovel.titulo}.`);
      }
    });
    navegar("/propostas");
  }

  return (
    <>
      <Cabecalho titulo={atual ? "Editar negociação" : "Nova negociação"} descricao="Uma negociação tem um cliente e um imóvel. O mesmo imóvel pode ter várias negociações enquanto estiver disponível ou reservado." />
      <form className="painel-bloco" onSubmit={salvar}>
        {erro ? <div className="mensagem">{erro}</div> : null}
        <div className="grade-form">
          <Campo rotulo="Cliente">
            <select value={form.clienteId} onChange={(e) => setForm({ ...form, clienteId: e.target.value })} required>
              <option value="">Selecione</option>
              {dados.clientes.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Imóvel">
            <select value={form.imovelId} onChange={(e) => setForm({ ...form, imovelId: e.target.value })} required>
              <option value="">Selecione</option>
              {imoveis.map((item) => <option key={item.id} value={item.id}>{item.titulo}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Corretor">
            <select value={form.corretorId} onChange={(e) => setForm({ ...form, corretorId: e.target.value })} required disabled={usuario.perfil === "Corretor"}>
              <option value="">Selecione</option>
              {corretores.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">{atual ? "Salvar alterações" : "Abrir negociação"}</button>
          <Link className="link-botao secundario" to="/propostas">Cancelar</Link>
        </div>
      </form>
    </>
  );
}
