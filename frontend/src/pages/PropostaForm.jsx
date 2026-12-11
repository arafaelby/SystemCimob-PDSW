import {api,catalogo} from "../services/api";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Campo } from "../components/Interface";
import { proximoId, registrarLog } from "../utils/formatar";

export function PropostaForm(){
  const { id } = useParams();
  const { dados, atualizar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.propostas.find((item) => item.id === Number(id));
  const [form, setForm] = useState(() => atual ? {
    negociacaoId: String(atual.negociacaoId), tipo: atual.tipo, valor: String(atual.valor),
    status: atual.status, observacao: atual.observacao || "",
  } : { negociacaoId: "", tipo: "Proposta inicial", valor: "", status: "Pendente", observacao: "" });
  const [erro, setErro] = useState("");
  if (id && !atual) return <p className="vazio">Proposta não encontrada.</p>;

  async function salvar(evento){
    evento.preventDefault();
    const valor = Number(String(form.valor).replace(",", "."));
    if (!form.negociacaoId || !Number.isFinite(valor) || valor <= 0) {
      setErro("Selecione uma negociação e informe um valor maior que zero.");
      return;
    }
    try{if(atual)await api(`/propostas/${atual.id}`,'PATCH',{id_status_proposta:await catalogo('/propostas/catalogos','status',form.status,'id_status_proposta')});else await api('/propostas','POST',{id_negociacao:Number(form.negociacaoId),id_tipo_proposta:await catalogo('/propostas/catalogos','tipos',form.tipo,'id_tipo_proposta'),valor,observacao:form.observacao});await atualizar();navegar('/propostas')}catch(e){setErro(e.message)}
  }

  return <>
    <Cabecalho titulo={atual ? "Editar proposta" : "Nova proposta"} descricao="Registre uma proposta vinculada a uma negociação."/>
    <form className="painel-bloco" onSubmit={salvar}>
      {erro && <div className="mensagem">{erro}</div>}
      <div className="grade-form">
        <Campo rotulo="Negociação">
          <select disabled={!!atual} value={form.negociacaoId} onChange={(e)=>setForm({...form,negociacaoId:e.target.value})} required>
            <option value="">Selecione uma negociação</option>
            {dados.negociacoes.map((n)=><option key={n.id} value={n.id}>{`#${n.id} · ${dados.clientes.find(c=>c.id===n.clienteId)?.nome || "Cliente"} · ${dados.imoveis.find(i=>i.id===n.imovelId)?.titulo || "Imóvel"}`}</option>)}
          </select>
        </Campo>
        <Campo rotulo="Tipo de proposta">
          <select disabled={!!atual} value={form.tipo} onChange={(e)=>setForm({...form,tipo:e.target.value})}><option>Proposta inicial</option><option>Contraproposta</option></select>
        </Campo>
        <Campo rotulo="Valor (R$)">
          <input type="number" min="0.01" step="0.01" disabled={!!atual} value={form.valor} onChange={(e)=>setForm({...form,valor:e.target.value})} required/>
        </Campo>
        <Campo rotulo="Status">
          <select disabled={!atual} value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}><option>Pendente</option><option>Em negociação</option><option>Aceita</option><option>Recusada</option></select>
        </Campo>
        <Campo rotulo="Observações">
          <textarea className="pn-textarea" disabled={!!atual} value={form.observacao} onChange={(e)=>setForm({...form,observacao:e.target.value})}/>
        </Campo>
      </div>
      <div className="grupo-botoes"><Link className="link-botao secundario" to="/propostas">Cancelar</Link><button className="botao" type="submit">{atual?"Salvar alterações":"Cadastrar proposta"}</button></div>
    </form>
  </>;
}
