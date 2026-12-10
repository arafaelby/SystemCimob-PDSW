import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDados } from "../hooks/useDados";
import { moeda } from "../utils/formatar";
import { Cabecalho, Selo, Tabela, nomeDe } from "../components/Interface";
import { Building2 } from "lucide-react";

export function Imoveis() {
  const { dados } = useDados();
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("");
  const [finalidade, setFinalidade] = useState("");

  const lista = useMemo(() => dados.imoveis.filter((imovel) => {
    const texto = `${imovel.titulo} ${imovel.endereco.bairro}`.toLowerCase();
    const okBusca = texto.includes(busca.toLowerCase());
    const okSituacao = !situacao || imovel.situacao === situacao;
    const okFinalidade = !finalidade || imovel.finalidade === finalidade;
    return okBusca && okSituacao && okFinalidade;
  }), [dados.imoveis, busca, situacao, finalidade]);

  return (
    <>
      <Cabecalho
        titulo="Imóveis"
        descricao="Consulte, cadastre e acompanhe a situação de cada imóvel."
        acoes={<Link className="link-botao" to="/imoveis/novo">+ Novo imóvel</Link>}
      />
      <div className="filtros">
        <input placeholder="Buscar por título ou bairro" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
          <option value="">Todas as situações</option>
          {["Disponível", "Reservado", "Vendido", "Alugado"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={finalidade} onChange={(e) => setFinalidade(e.target.value)}>
          <option value="">Todas as finalidades</option>
          {["Venda", "Locação", "Ambas"].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <Tabela
        quantidade={lista.length}
        vazia="Nenhum imóvel encontrado."
        colunas={["Imóvel", "Finalidade", "Bairro", "Valor", "Corretor", "Situação", ""]}
      >
        {lista.map((imovel) => (
          <tr key={imovel.id}>
            <td>
              <div className="property-name-cell">{imovel.imagem ? <img src={imovel.imagem} alt=""/> : <span className="property-thumb-placeholder">
                <Building2 size={23} strokeWidth={1.8}/>
              </span>}<div><strong>{imovel.titulo}</strong>
              <small>{imovel.tipo} · {imovel.quartos} quarto(s)</small></div></div>
            </td>
            <td>{imovel.finalidade}</td>
            <td>{imovel.endereco.bairro}</td>
            <td>{moeda(imovel.valor)}</td>
            <td>{nomeDe(dados.usuarios, imovel.corretorId)}</td>
            <td><Selo valor={imovel.situacao} /></td>
            <td><Link to={`/imoveis/${imovel.id}`}>Abrir</Link></td>
          </tr>
        ))}
      </Tabela>
    </>
  );
}
