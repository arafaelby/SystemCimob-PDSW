import { criarBase } from "./baseInicial";

const CHAVE = "systemcimob.dados.v1";

export function carregarDados() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (!salvo) return criarBase();
    const dados = JSON.parse(salvo);
    if (!dados?.usuarios || !dados?.imoveis || !dados?.logs) return criarBase();
    return dados;
  } catch {
    return criarBase();
  }
}

export function salvarDados(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

export function restaurarDados() {
  const dados = criarBase();
  salvarDados(dados);
  return dados;
}
