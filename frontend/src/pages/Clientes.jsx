import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Tabela, nomeDe } from "../components/Interface";

export function Clientes() {
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const [busca, setBusca] = useState("");
  const lista = useMemo(() => dados.clientes.filter((cliente) => {
    const doCorretor = usuario.perfil !== "Corretor" || cliente.corretorId === usuario.id || !cliente.corretorId;
    const texto = `${cliente.nome} ${cliente.telefone}`.toLowerCase().includes(busca.toLowerCase());
    return doCorretor && texto;
  }), [dados.clientes, busca, usuario]);

  function excluir(cliente) {
    const vinculos = dados.visitas.some(x => x.clienteId === cliente.id) || dados.negociacoes.some(x => x.clienteId === cliente.id) || (dados.atendimentos || []).some(x => x.clienteId === cliente.id);
    if (vinculos) { window.alert("Não é possível excluir este cliente porque existem visitas, negociações ou atendimentos vinculados a ele."); return; }
    if (!window.confirm(`Deseja realmente excluir o cliente ${cliente.nome}?`)) return;
    alterar(base => { base.clientes = base.clientes.filter(x => x.id !== cliente.id); });
  }

  return (
    <>
      <Cabecalho
        titulo="Clientes"
        descricao="Interessados, origem do contato e imóveis de interesse."
        acoes={<Link className="link-botao" to="/clientes/novo">+ Novo cliente</Link>}
      />
      <div className="filtros">
        <input placeholder="Buscar por nome ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>
      <Tabela quantidade={lista.length} vazia="Nenhum cliente encontrado." colunas={["Cliente", "Origem", "Corretor", "Interesses", "Ações"]}>
        {lista.map((cliente) => (
          <tr key={cliente.id}>
            <td><strong>{cliente.nome}</strong><div>{cliente.telefone}</div></td>
            <td>{cliente.origem}</td>
            <td>{nomeDe(dados.usuarios, cliente.corretorId)}</td>
            <td>{cliente.imoveisInteresse.length}</td>
            <td className="acoes-tabela"><Link className="table-action" to={`/clientes/${cliente.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(cliente)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
