import { usePaginaApi } from "../hooks/usePaginaApi";
import { api } from "../services/api";
import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { Cabecalho, Selo, Tabela } from "../components/Interface";

export function Proprietarios() {
  const { dados, atualizar, erro, carregando } = useDados();
  const consulta = usePaginaApi("/proprietarios", dados);
  const lista = consulta.dados.map(r=>({...r,id:r.id_proprietario,documento:r.cpf_cnpj}));
  async function excluir(item) {
    if (dados.imoveis.some(imovel => imovel.proprietarioId === item.id)) { window.alert("Não é possível excluir este proprietário porque há imóveis vinculados a ele."); return; }
    if (!window.confirm(`Deseja realmente excluir o proprietário ${item.nome}?`)) return;
    try { await api(`/proprietarios/${item.id}`, "DELETE"); await atualizar(); } catch(e) { window.alert(e.message); }
  }
  return (
    <>
      <Cabecalho
        titulo="Proprietários"
        descricao="Cadastro de contato e imóveis associados."
        acoes={<Link className="link-botao" to="/proprietarios/novo">+ Novo proprietário</Link>}
      />
      {erro && <p role="alert">{erro}</p>}{carregando && <p>Carregando...</p>}
      <Tabela paginar={false} quantidade={lista.length} vazia="Nenhum proprietário cadastrado." colunas={["Nome", "Documento", "Telefone", "Imóveis", "Situação", "Ações"]}>
        {lista.map((item) => (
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
      {consulta.erro && <p role="alert">{consulta.erro}</p>}
      {consulta.carregando && <p>Consultando página...</p>}
      <div className="grupo-botoes" style={{padding:12,flexWrap:"wrap"}}>
        <label>Registros por página <select value={consulta.limite} onChange={e=>consulta.setLimite(Number(e.target.value))}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label>
        <button disabled={consulta.carregando||consulta.pagina<=1} onClick={()=>consulta.setPagina(consulta.pagina-1)}>Anterior</button>
        <span>Página {consulta.pagina} de {Math.max(1,Math.ceil(consulta.total/consulta.limite))} · {consulta.total} registros</span>
        <button disabled={consulta.carregando||consulta.pagina*consulta.limite>=consulta.total} onClick={()=>consulta.setPagina(consulta.pagina+1)}>Próxima</button>
      </div>
    </>
  );
}
