import {usePaginaApi} from "../hooks/usePaginaApi";
import {map} from "../context/DadosContext";
import {api} from "../services/api";
import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { dataHora } from "../utils/formatar";
import { Cabecalho, Selo, Tabela, nomeDe } from "../components/Interface";

export function Visitas() {
  const { dados, atualizar } = useDados();
  async function excluir(item){const observacoes=prompt('Motivo do cancelamento');if(!observacoes)return;try{await api(`/visitas/${item.id}/cancelar`,'POST',{observacoes});await atualizar()}catch(e){alert(e.message)}}
  const consulta=usePaginaApi("/visitas",dados);
  const registros=consulta.dados.map(map.visitas);
  return (
    <>
      <Cabecalho
        titulo="Visitas"
        descricao="Agendamento com cliente, imóvel, corretor, data e horário."
        acoes={<Link className="link-botao" to="/visitas/nova">+ Nova visita</Link>}
      />
      <Tabela consulta={consulta} quantidade={registros.length} vazia="Nenhuma visita registrada." colunas={["Quando", "Cliente", "Imóvel", "Corretor", "Status", "Ações"]}>
        {registros.map((visita) => (
          <tr key={visita.id}>
            <td>{dataHora(visita.inicio)}</td>
            <td>{nomeDe(dados.clientes, visita.clienteId)}</td>
            <td>{nomeDe(dados.imoveis, visita.imovelId, "titulo")}</td>
            <td>{nomeDe(dados.corretores, visita.corretorId)}</td>
            <td><Selo valor={visita.status} /></td>
            <td className="acoes-tabela"><Link className="table-action" to={`/visitas/${visita.id}`}>Editar</Link><button type="button" className="table-action-btn excluir" onClick={() => excluir(visita)}>Excluir</button></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
