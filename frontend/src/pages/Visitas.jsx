import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { dataHora } from "../utils/formatar";
import { Cabecalho, Selo, Tabela, nomeDe } from "../components/Interface";

export function Visitas() {
  const { dados, alterar } = useDados();
  function excluir(visita) {
    if (!window.confirm("Deseja realmente excluir esta visita?")) return;
    alterar(base => { base.visitas = base.visitas.filter(x => x.id !== visita.id); });
  }
  return (
    <>
      <Cabecalho
        titulo="Visitas"
        descricao="Agendamento com cliente, imóvel, corretor, data e horário."
        acoes={<Link className="link-botao" to="/visitas/nova">+ Nova visita</Link>}
      />
      <Tabela quantidade={dados.visitas.length} vazia="Nenhuma visita registrada." colunas={["Quando", "Cliente", "Imóvel", "Corretor", "Status", "Ações"]}>
        {dados.visitas.map((visita) => (
          <tr key={visita.id}>
            <td>{dataHora(visita.inicio)}</td>
            <td>{nomeDe(dados.clientes, visita.clienteId)}</td>
            <td>{nomeDe(dados.imoveis, visita.imovelId, "titulo")}</td>
            <td>{nomeDe(dados.usuarios, visita.corretorId)}</td>
            <td><Selo valor={visita.status} /></td>
            <td className="acoes-tabela"><Link className="table-action" to={`/visitas/${visita.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(visita)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
