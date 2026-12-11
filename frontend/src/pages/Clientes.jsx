import {usePaginaApi} from "../hooks/usePaginaApi";
import {map} from "../context/DadosContext";
import {api} from "../services/api";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Tabela, nomeDe } from "../components/Interface";

export function Clientes() {
  const { dados, atualizar } = useDados();
  const [busca, setBusca] = useState("");
  const consulta=usePaginaApi("/clientes?busca="+encodeURIComponent(busca),dados);
  const lista=consulta.dados.map(map.clientes);
  async function excluir(item){if(!confirm('Desativar cliente?'))return;try{await api(`/clientes/${item.id}`,'DELETE');await atualizar()}catch(e){alert(e.message)}}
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
      <Tabela consulta={consulta} quantidade={lista.length} vazia="Nenhum cliente encontrado." colunas={["Cliente", "Origem", "Corretor", "Interesses", "Ações"]}>
        {lista.map((cliente) => (
          <tr key={cliente.id}>
            <td><strong>{cliente.nome}</strong><div>{cliente.telefone}</div></td>
            <td>{cliente.origem}</td>
            <td>{nomeDe(dados.corretores, cliente.corretorId)}</td>
            <td>{cliente.imoveisInteresse.length}</td>
            <td className="acoes-tabela"><Link className="table-action" to={`/clientes/${cliente.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(cliente)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
