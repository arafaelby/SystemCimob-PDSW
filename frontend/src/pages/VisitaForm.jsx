import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { paraEntradaDataHora, proximoId, registrarLog } from "../utils/formatar";
import { Cabecalho, Campo } from "../components/Interface";

const STATUS = ["Agendada", "Realizada", "Cancelada", "Não realizada"];

export function VisitaForm() {
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.visitas.find((item) => item.id === Number(id));
  const [form, setForm] = useState(atual ? {
    ...atual,
    inicio: paraEntradaDataHora(atual.inicio),
    fim: paraEntradaDataHora(atual.fim),
  } : {
    clienteId: "",
    imovelId: "",
    corretorId: usuario.perfil === "Corretor" ? usuario.id : "",
    status: "Agendada",
    inicio: "",
    fim: "",
    observacoes: "",
  });
  const [erro, setErro] = useState("");
  const imoveisVisitaveis = dados.imoveis.filter((item) => ["Disponível", "Reservado"].includes(item.situacao) || item.id === Number(atual?.imovelId));
  const corretores = dados.usuarios.filter((item) => item.perfil === "Corretor" && item.ativo);

  function salvar(evento) {
    evento.preventDefault();
    if (!form.inicio || !form.fim || Number.isNaN(new Date(form.inicio).getTime()) || Number.isNaN(new Date(form.fim).getTime())) {
      setErro("Informe a data e o horário de início e fim da visita."); return;
    }
    if (form.status === "Agendada" && new Date(form.inicio).getTime() < Date.now()) {
      setErro("Não é possível agendar uma visita para uma data ou horário no passado."); return;
    }
    if (new Date(form.fim) <= new Date(form.inicio)) {
      setErro("O horário final precisa ser depois do início.");
      return;
    }
    if ((form.status === "Cancelada" || form.status === "Não realizada") && !form.observacoes.trim()) {
      setErro("Registre o motivo nas observações.");
      return;
    }
    alterar((base) => {
      const registro = {
        ...form,
        clienteId: Number(form.clienteId),
        imovelId: Number(form.imovelId),
        corretorId: Number(form.corretorId),
        inicio: new Date(form.inicio).toISOString(),
        fim: new Date(form.fim).toISOString(),
      };
      if (atual) {
        const indice = base.visitas.findIndex((item) => item.id === atual.id);
        base.visitas[indice] = { ...registro, id: atual.id };
        registrarLog(base, usuario, "VISITA", atual.id, "UPDATE", `Atualizou a visita para ${registro.status}.`);
      } else {
        const novoId = proximoId(base.visitas);
        base.visitas.unshift({ ...registro, id: novoId });
        registrarLog(base, usuario, "VISITA", novoId, "INSERT", "Agendou uma visita.");
      }
    });
    navegar("/visitas");
  }

  return (
    <>
      <Cabecalho titulo={atual ? "Atualizar visita" : "Agendar visita"} descricao="A visita fica ligada a um cliente, um imóvel e um corretor." />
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
              {imoveisVisitaveis.map((item) => <option key={item.id} value={item.id}>{item.titulo} · {item.situacao}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Corretor">
            <select value={form.corretorId} onChange={(e) => setForm({ ...form, corretorId: e.target.value })} required disabled={usuario.perfil === "Corretor"}>
              <option value="">Selecione</option>
              {corretores.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Início"><input type="datetime-local" value={form.inicio} onChange={(e) => setForm({ ...form, inicio: e.target.value })} required /></Campo>
          <Campo rotulo="Fim"><input type="datetime-local" value={form.fim} onChange={(e) => setForm({ ...form, fim: e.target.value })} required /></Campo>
          <div className="cheio">
            <Campo rotulo="Observações"><textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></Campo>
          </div>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">Salvar</button>
          <Link className="link-botao secundario" to="/visitas">Cancelar</Link>
        </div>
      </form>
    </>
  );
}
