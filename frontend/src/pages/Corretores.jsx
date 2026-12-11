import {usePaginaApi} from "../hooks/usePaginaApi";
import {map} from "../context/DadosContext";
import {api} from "../services/api";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Selo, Tabela } from "../components/Interface";

export function Corretores() {
  const { dados, atualizar } = useDados();
  const [busca, setBusca] = useState("");
  const consulta=usePaginaApi("/corretores?busca="+encodeURIComponent(busca),dados);
  const corretores=consulta.dados.map(map.corretores);
  async function excluir(item){if(!confirm('Desativar corretor?'))return;try{await api(`/corretores/${item.id}`,'DELETE');await atualizar()}catch(e){alert(e.message)}}
  return (
    <>
      <Cabecalho titulo="Corretores" descricao="Gerencie os corretores, seus dados profissionais e suas atividades." acoes={<Link className="link-botao" to="/corretores/novo">+ Novo corretor</Link>} />
      <div className="filtros"><input placeholder="Pesquisar por nome, e-mail ou CRECI..." value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
      <Tabela consulta={consulta} quantidade={corretores.length} vazia="Nenhum corretor cadastrado." colunas={["Corretor", "CRECI", "Telefone", "Clientes", "Visitas", "Situação", "Ações"]}>
        {corretores.map((item) => (
          <tr key={item.id}>
            <td><strong>{item.nome}</strong><div>{item.email}</div></td>
            <td>{item.creci}</td>
            <td>{item.telefone}</td>
            <td>{dados.clientes.filter((cliente) => cliente.corretorId === item.id).length}</td>
            <td>{dados.visitas.filter((visita) => visita.corretorId === item.id).length}</td>
            <td><Selo valor={item.ativo ? "Ativo" : "Inativo"} /></td>
            <td className="acoes-tabela"><Link className="table-action" to={`/corretores/${item.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(item)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
