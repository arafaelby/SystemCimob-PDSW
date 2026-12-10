import { Link } from "react-router-dom";
import { useState } from "react";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Selo, Tabela } from "../components/Interface";

export function Corretores() {
  const { dados, alterar } = useDados();
  const [busca, setBusca] = useState("");
  const corretores = dados.usuarios.filter((item) => item.perfil === "Corretor" && `${item.nome} ${item.email} ${item.creci}`.toLowerCase().includes(busca.toLowerCase()));
  function excluir(item) {
    const vinculos = dados.clientes.some(x => x.corretorId === item.id) || dados.visitas.some(x => x.corretorId === item.id) || dados.negociacoes.some(x => x.corretorId === item.id) || dados.imoveis.some(x => x.corretorId === item.id);
    if (vinculos) { window.alert("Não é possível excluir este corretor porque existem registros vinculados a ele."); return; }
    if (!window.confirm(`Deseja realmente excluir o corretor ${item.nome}?`)) return;
    alterar(base => { base.usuarios = base.usuarios.filter(x => x.id !== item.id); });
  }
  return (
    <>
      <Cabecalho titulo="Corretores" descricao="Gerencie os corretores, seus dados profissionais e suas atividades." acoes={<Link className="link-botao" to="/corretores/novo">+ Novo corretor</Link>} />
      <div className="filtros"><input placeholder="Pesquisar por nome, e-mail ou CRECI..." value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
      <Tabela quantidade={corretores.length} vazia="Nenhum corretor cadastrado." colunas={["Corretor", "CRECI", "Telefone", "Clientes", "Visitas", "Situação", "Ações"]}>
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
