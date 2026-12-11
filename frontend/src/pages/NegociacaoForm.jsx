import {api,catalogo} from "../services/api";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { proximoId, registrarLog } from "../utils/formatar";
import { Cabecalho, Campo } from "../components/Interface";

export function NegociacaoForm() {
  const { id } = useParams();
  const { dados, atualizar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.negociacoes.find((item) => item.id === Number(id));
  const [form, setForm] = useState(() => atual ? { clienteId: String(atual.clienteId), imovelId: String(atual.imovelId), corretorId: String(atual.corretorId) } : {
    clienteId: "", imovelId: "", corretorId: usuario.perfil === "Corretor" ? String(dados.corretores[0]?.id||"") : "",
  });
  const [erro, setErro] = useState("");
  const imoveis = dados.imoveis.filter((item) => item.situacao === "Disponível" || item.situacao === "Reservado");
  const corretores = dados.corretores.filter(item=>item.ativo);

  if (id && !atual) return <p className="vazio">Negociação não encontrada.</p>;

  async function salvar(evento) {
    evento.preventDefault();
    const imovel = dados.imoveis.find((item) => item.id === Number(form.imovelId));
    if (!imovel || imovel.situacao === "Vendido" || imovel.situacao === "Alugado") {
      setErro("Imóvel vendido ou alugado não entra em nova negociação.");
      return;
    }
    try{if(atual)throw Error('Vínculos da negociação não podem ser editados');await api('/negociacoes','POST',{id_cliente:Number(form.clienteId),id_imovel:Number(form.imovelId),id_corretor:Number(form.corretorId)});await atualizar();navegar('/propostas')}catch(e){setErro(e.message)}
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
