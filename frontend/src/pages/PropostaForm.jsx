import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Campo } from "../components/Interface";
import { proximoId, registrarLog } from "../utils/formatar";

export function PropostaForm(){
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.propostas.find((item) => item.id === Number(id));
  const [form, setForm] = useState(() => atual ? {
    negociacaoId: String(atual.negociacaoId), tipo: atual.tipo, valor: String(atual.valor),
    status: atual.status, observacao: atual.observacao || "",
  } : { negociacaoId: "", tipo: "Proposta inicial", valor: "", status: "Pendente", observacao: "" });
  const [erro, setErro] = useState("");
  if (id && !atual) return <p className="vazio">Proposta não encontrada.</p>;

  function salvar(evento){
    evento.preventDefault();
    const valor = Number(String(form.valor).replace(",", "."));
    if (!form.negociacaoId || !Number.isFinite(valor) || valor <= 0) {
      setErro("Selecione uma negociação e informe um valor maior que zero.");
      return;
    }
    alterar((base) => {
      if (atual) {
        const proposta = base.propostas.find((item) => item.id === atual.id);
        Object.assign(proposta, { negociacaoId: Number(form.negociacaoId), tipo: form.tipo, valor, status: form.status, observacao: form.observacao });
        registrarLog(base, usuario, "PROPOSTA", atual.id, "UPDATE", "Atualizou uma proposta.");
      } else {
        const novoId = proximoId(base.propostas);
        base.propostas.unshift({ id: novoId, negociacaoId: Number(form.negociacaoId), tipo: form.tipo, valor, status: form.status, observacao: form.observacao, usuarioId: usuario.id, dataHora: new Date().toISOString() });
        registrarLog(base, usuario, "PROPOSTA", novoId, "INSERT", "Cadastrou uma proposta.");
      }
    });
    navegar("/propostas");
  }

  return <>
    <Cabecalho titulo={atual ? "Editar proposta" : "Nova proposta"} descricao="Registre uma proposta vinculada a uma negociação."/>
    <form className="painel-bloco" onSubmit={salvar}>
      {erro && <div className="mensagem">{erro}</div>}
      <div className="grade-form">
        <Campo rotulo="Negociação">
          <select value={form.negociacaoId} onChange={(e)=>setForm({...form,negociacaoId:e.target.value})} required>
            <option value="">Selecione uma negociação</option>
            {dados.negociacoes.map((n)=><option key={n.id} value={n.id}>{`#${n.id} · ${dados.clientes.find(c=>c.id===n.clienteId)?.nome || "Cliente"} · ${dados.imoveis.find(i=>i.id===n.imovelId)?.titulo || "Imóvel"}`}</option>)}
          </select>
        </Campo>
        <Campo rotulo="Tipo de proposta">
          <select value={form.tipo} onChange={(e)=>setForm({...form,tipo:e.target.value})}><option>Proposta inicial</option><option>Contraproposta</option></select>
        </Campo>
        <Campo rotulo="Valor (R$)">
          <input type="number" min="0.01" step="0.01" value={form.valor} onChange={(e)=>setForm({...form,valor:e.target.value})} required/>
        </Campo>
        <Campo rotulo="Status">
          <select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}><option>Pendente</option><option>Em negociação</option><option>Aceita</option><option>Recusada</option></select>
        </Campo>
        <Campo rotulo="Observações">
          <textarea className="pn-textarea" value={form.observacao} onChange={(e)=>setForm({...form,observacao:e.target.value})}/>
        </Campo>
      </div>
      <div className="grupo-botoes"><Link className="link-botao secundario" to="/propostas">Cancelar</Link><button className="botao" type="submit">{atual?"Salvar alterações":"Cadastrar proposta"}</button></div>
    </form>
  </>;
}
