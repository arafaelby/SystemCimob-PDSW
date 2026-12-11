import { Children, useState } from "react";

export function Cabecalho({ titulo, descricao, acoes, mostrarAtualizar = true }) {
  return (
    <header className="pagina-cabecalho">
      <div>
        <h1>{titulo}</h1>
        {descricao ? <p>{descricao}</p> : null}
      </div>

      <div className="acoes">
        {mostrarAtualizar && (
          <button
            className="btn btn-outline"
            onClick={() => window.location.reload()}
          >
            ⟳ &nbsp;Atualizar
          </button>
        )}

        {acoes}
      </div>
    </header>
  );
}

export function Campo({ rotulo, erro, children }) {
  return (
    <label className="campo">
      <span>{rotulo}</span>
      {children}
      {erro ? <small>{erro}</small> : null}
    </label>
  );
}

export function Selo({ valor }) {
  const classe = {
    Disponível: "ok",
    Realizada: "ok",
    Aceita: "ok",
    Encerrada: "ok",
    Ativo: "ok",
    Reservado: "alerta",
    Pendente: "alerta",
    "Em negociação": "alerta",
    Agendada: "info",
    Aberta: "info",
    "Proposta inicial": "info",
    Vendido: "neutro",
    Alugado: "neutro",
    Contraproposta: "neutro",
    Inativo: "neutro",
    Cancelada: "perigo",
    "Não realizada": "perigo",
    Recusada: "perigo",
    Desistida: "perigo",
  }[valor] || "neutro";
  return <span className={`selo ${classe}`}>{valor}</span>;
}

export function Tabela({ colunas, children, vazia, quantidade, paginar = true, consulta }) {
  const [limite, setLimite] = useState(10);
  const [pagina, setPagina] = useState(1);
  const linhas = Children.toArray(children);
  const total = linhas.length;
  const paginas = Math.max(1, Math.ceil(total / limite));
  const atual = Math.min(pagina, paginas);

  if (!quantidade && !consulta) return <p className="vazio">{vazia}</p>;
  return (
    <div className="tabela-envoltorio">
      <table className="dados">
        <thead>
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna}>{coluna}</th>
            ))}
          </tr>
        </thead>
        <tbody>{paginar && !consulta ? linhas.slice((atual - 1) * limite, atual * limite) : children}</tbody>
      </table>
      {consulta && <PaginacaoApi consulta={consulta}/>}
      {paginar && !consulta && <div className="grupo-botoes" style={{padding: 12, flexWrap: "wrap"}}>
        <label>Registros por página <select value={limite} onChange={e => {setLimite(Number(e.target.value)); setPagina(1);}}>{[10,25,50].map(n => <option key={n}>{n}</option>)}</select></label>
        <button type="button" disabled={atual === 1} onClick={() => setPagina(atual - 1)}>Anterior</button>
        <span>Página {atual} de {paginas} · {total ? (atual - 1) * limite + 1 : 0}–{Math.min(atual * limite, total)} de {total} registros</span>
        <button type="button" disabled={atual >= paginas} onClick={() => setPagina(atual + 1)}>Próxima</button>
      </div>}
    </div>
  );
}

export function nomeDe(lista, id, campo = "nome") {
  return lista.find((item) => item.id === Number(id))?.[campo] ?? "—";
}

export function PaginacaoApi({consulta:c}) {return <div className="grupo-botoes" style={{padding:12,flexWrap:"wrap"}}>{c.erro && <p role="alert">{c.erro}</p>}{c.carregando && <span>Consultando página...</span>}<label>Registros por página <select value={c.limite} onChange={e=>c.setLimite(Number(e.target.value))}>{[10,25,50].map(n=><option key={n}>{n}</option>)}</select></label><button type="button" disabled={c.carregando||c.pagina<=1} onClick={()=>c.setPagina(c.pagina-1)}>Anterior</button><span>Página {c.pagina} de {Math.max(1,Math.ceil(c.total/c.limite))} · {c.total} registros</span><button type="button" disabled={c.carregando||c.pagina*c.limite>=c.total} onClick={()=>c.setPagina(c.pagina+1)}>Próxima</button></div>}
