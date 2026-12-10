import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Selo, Tabela } from "../components/Interface";

export function Proprietarios() {
  const { dados, alterar } = useDados();
  function excluir(item) {
    if (dados.imoveis.some(imovel => imovel.proprietarioId === item.id)) { window.alert("Não é possível excluir este proprietário porque há imóveis vinculados a ele."); return; }
    if (!window.confirm(`Deseja realmente excluir o proprietário ${item.nome}?`)) return;
    alterar(base => { base.proprietarios = base.proprietarios.filter(x => x.id !== item.id); });
  }
  return (
    <>
      <Cabecalho
        titulo="Proprietários"
        descricao="Cadastro de contato e imóveis associados."
        acoes={<Link className="link-botao" to="/proprietarios/novo">+ Novo proprietário</Link>}
      />
      <Tabela quantidade={dados.proprietarios.length} vazia="Nenhum proprietário cadastrado." colunas={["Nome", "Documento", "Telefone", "Imóveis", "Situação", "Ações"]}>
        {dados.proprietarios.map((item) => (
          <tr key={item.id}>
            <td><strong>{item.nome}</strong><div>{item.email || "Sem e-mail"}</div></td>
            <td>{item.documento}</td>
            <td>{item.telefone}</td>
            <td>{dados.imoveis.filter((imovel) => imovel.proprietarioId === item.id).length}</td>
            <td><Selo valor={item.ativo ? "Ativo" : "Inativo"} /></td>
            <td className="acoes-tabela"><Link className="table-action" to={`/proprietarios/${item.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(item)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
