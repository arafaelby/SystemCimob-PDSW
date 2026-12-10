import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { carregarDados, restaurarDados, salvarDados } from "../services/dados";

const DadosContext = createContext(null);

export function ProvedorDados({ children }) {
  const [dados, setDados] = useState(() => carregarDados());

  useEffect(() => {
    salvarDados(dados);
  }, [dados]);

  const alterar = useCallback((mutacao) => {
    setDados((atual) => {
      const copia = structuredClone(atual);
      mutacao(copia);
      return copia;
    });
  }, []);

  const restaurar = useCallback(() => {
    setDados(restaurarDados());
  }, []);

  const valor = useMemo(() => ({ dados, alterar, restaurar }), [dados, alterar, restaurar]);

  return <DadosContext.Provider value={valor}>{children}</DadosContext.Provider>;
}

export function useDados() {
  const contexto = useContext(DadosContext);
  if (!contexto) throw new Error("useDados precisa estar dentro de ProvedorDados.");
  return contexto;
}
