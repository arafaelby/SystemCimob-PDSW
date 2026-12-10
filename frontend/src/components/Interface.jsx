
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

export function Tabela({ colunas, children, vazia, quantidade }) {
  if (!quantidade) return <p className="vazio">{vazia}</p>;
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
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function nomeDe(lista, id, campo = "nome") {
  return lista.find((item) => item.id === Number(id))?.[campo] ?? "—";
}
