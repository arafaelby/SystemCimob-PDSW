import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { dataHora } from "../utils/formatar";
import { Cabecalho, Selo, Tabela, nomeDe } from "../components/Interface";

export function Negociacoes() {
  const { dados } = useDados();
  return (
    <>
      <Cabecalho
        titulo="Negociações"
        descricao="Cada negociação liga um cliente a um imóvel e reúne as propostas."
        acoes={<Link className="link-botao" to="/negociacoes/nova">Nova negociação</Link>}
      />
      <Tabela quantidade={dados.negociacoes.length} vazia="Nenhuma negociação registrada." colunas={["Abertura", "Cliente", "Imóvel", "Corretor", "Status", ""]}>
        {dados.negociacoes.map((item) => (
          <tr key={item.id}>
            <td>{dataHora(item.abertura)}</td>
            <td>{nomeDe(dados.clientes, item.clienteId)}</td>
            <td>{nomeDe(dados.imoveis, item.imovelId, "titulo")}</td>
            <td>{nomeDe(dados.usuarios, item.corretorId)}</td>
            <td><Selo valor={item.status} /></td>
            <td><Link to={`/negociacoes/${item.id}`}>Abrir</Link></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
