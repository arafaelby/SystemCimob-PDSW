import {api,catalogo} from "../services/api";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { dataHora, mascararDocumento, mascararTelefone, proximoId, registrarLog, cpfValido, emailValido, telefoneValido } from "../utils/formatar";
import { Cabecalho, Campo } from "../components/Interface";

const ORIGENS = ["Indicação", "Site", "Telefone", "Redes sociais"];
const VAZIO = {
  nome: "",
  cpf: "",
  email: "",
  telefone: "",
  origem: "Indicação",
  corretorId: "",
  consentimentoLgpd: false,
  ativo: true,
  preferencia: { tipo: "Casa", finalidade: "Venda", valorMin: "", valorMax: "", quartosMin: "", bairroCidade: "" },
  imoveisInteresse: [],
};

export function ClienteForm() {
  const { id } = useParams();
  const { dados, atualizar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.clientes.find((item) => item.id === Number(id));
  const [form, setForm] = useState(atual || {
    ...VAZIO,
    corretorId: usuario.perfil === "Corretor" ? dados.corretores[0]?.id || "" : "",
  });
  const [atendimento, setAtendimento] = useState({ canal: "Telefone", descricao: "", imovelId: "" });
  const [erro, setErro] = useState("");
  const corretores = dados.corretores.filter(item=>item.ativo);
  const historico = dados.atendimentos.filter((item) => item.clienteId === atual?.id);

  const [limiteHistorico, setLimiteHistorico] = useState(10);
  const [paginaHistorico, setPaginaHistorico] = useState(1);
  const paginasHistorico = Math.max(1, Math.ceil(historico.length / limiteHistorico));
  const paginaAtual = Math.min(paginaHistorico, paginasHistorico);

  async function salvar(evento) {
    evento.preventDefault();
    if (!cpfValido(form.cpf)) { setErro("Informe um CPF válido."); return; }
    if (form.email.trim() && !emailValido(form.email)) { setErro("Informe um e-mail válido."); return; }
    if (!telefoneValido(form.telefone)) { setErro("Informe um telefone válido com DDD."); return; }
    if (!form.consentimentoLgpd) {
      setErro("Registre o consentimento do cliente para tratar os dados pessoais.");
      return;
    }
    try{const p=form.preferencia;const body={nome:form.nome,cpf:form.cpf,email:form.email||null,telefone:form.telefone,id_origem:await catalogo('/clientes/catalogos','origens',form.origem,'id_origem'),id_corretor:form.corretorId?Number(form.corretorId):null,consentimento_lgpd:form.consentimentoLgpd,preferencias:[{id_tipo_imovel:await catalogo('/clientes/catalogos','tipos',p.tipo,'id_tipo_imovel'),finalidade:p.finalidade,valor_min:p.valorMin?Number(p.valorMin):null,valor_max:p.valorMax?Number(p.valorMax):null,quartos_min:p.quartosMin?Number(p.quartosMin):null,bairro_cidade:p.bairroCidade}],imoveis:form.imoveisInteresse.map(Number)};await api(atual?`/clientes/${atual.id}`:'/clientes',atual?'PATCH':'POST',body);await atualizar();navegar('/clientes')}catch(e){setErro(e.message)}
  }

  async function registrarAtendimento(evento) {
    evento.preventDefault();
    if (!atendimento.descricao.trim()) return;
    try{await api('/atendimentos','POST',{id_cliente:atual.id,id_corretor:Number(form.corretorId),id_imovel:atendimento.imovelId?Number(atendimento.imovelId):null,canal:atendimento.canal,descricao:atendimento.descricao});await atualizar()}catch(e){setErro(e.message);return}
    setAtendimento({ canal: "Telefone", descricao: "", imovelId: "" });
  }

  return (
    <>
      <Cabecalho titulo={atual ? "Editar cliente" : "Cadastrar cliente"} descricao="Identificação, preferências e imóveis de interesse." />
      <form className="painel-bloco" onSubmit={salvar}>
        {erro ? <div className="mensagem">{erro}</div> : null}
        <div className="grade-form">
          <Campo rotulo="Nome"><input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required /></Campo>
          <Campo rotulo="CPF"><input value={form.cpf} required inputMode="numeric" maxLength={14} onChange={(e) => setForm({ ...form, cpf: mascararDocumento(e.target.value) })} /></Campo>
          <Campo rotulo="E-mail"><input type="email" value={form.email.trim()} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Campo>
          <Campo rotulo="Telefone"><input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: mascararTelefone(e.target.value) })} required /></Campo>
          <Campo rotulo="Origem do contato">
            <select value={form.origem} onChange={(e) => setForm({ ...form, origem: e.target.value })}>
              {ORIGENS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Corretor responsável">
            <select value={form.corretorId || ""} onChange={(e) => setForm({ ...form, corretorId: e.target.value })}>
              <option value="">Sem corretor</option>
              {corretores.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Tipo desejado"><input value={form.preferencia.tipo} onChange={(e) => setForm({ ...form, preferencia: { ...form.preferencia, tipo: e.target.value } })} /></Campo>
          <Campo rotulo="Finalidade desejada">
            <select value={form.preferencia.finalidade} onChange={(e) => setForm({ ...form, preferencia: { ...form.preferencia, finalidade: e.target.value } })}>
              {["Venda", "Locação"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Valor mínimo"><input type="number" min="0" value={form.preferencia.valorMin} onChange={(e) => setForm({ ...form, preferencia: { ...form.preferencia, valorMin: e.target.value } })} /></Campo>
          <Campo rotulo="Valor máximo"><input type="number" min="0" value={form.preferencia.valorMax} onChange={(e) => setForm({ ...form, preferencia: { ...form.preferencia, valorMax: e.target.value } })} /></Campo>
          <Campo rotulo="Bairro ou cidade"><input value={form.preferencia.bairroCidade} onChange={(e) => setForm({ ...form, preferencia: { ...form.preferencia, bairroCidade: e.target.value } })} /></Campo>
          <div className="cheio">
            <span>Imóveis de interesse</span>
            <div className="checks">
              {dados.imoveis.map((imovel) => (
                <label key={imovel.id}>
                  <input
                    type="checkbox"
                    checked={form.imoveisInteresse.map(Number).includes(imovel.id)}
                    onChange={() => {
                      const ids = form.imoveisInteresse.map(Number);
                      const proxima = ids.includes(imovel.id) ? ids.filter((item) => item !== imovel.id) : [...ids, imovel.id];
                      setForm({ ...form, imoveisInteresse: proxima });
                    }}
                  />
                  {imovel.titulo}
                </label>
              ))}
            </div>
          </div>
          <label className="check-linha cheio">
            <input type="checkbox" checked={form.consentimentoLgpd} onChange={(e) => setForm({ ...form, consentimentoLgpd: e.target.checked })} />
            O cliente autoriza o uso dos dados para atendimento imobiliário (LGPD).
          </label>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">Salvar</button>
          <Link className="link-botao secundario" to="/clientes">Cancelar</Link>
        </div>
      </form>
      {atual ? (
        <article className="painel-bloco" style={{ marginTop: 16 }}>
          <h2>Histórico de atendimentos</h2>
          <ul className="lista-simples">
            {historico.slice((paginaAtual - 1) * limiteHistorico, paginaAtual * limiteHistorico).map((item) => (
              <li key={item.id}>
                <div><strong>{item.canal}</strong><div>{item.descricao}</div></div>
                <span>{dataHora(item.dataHora)}</span>
              </li>
            ))}
          </ul>
          <div className="grupo-botoes" style={{padding: 12, flexWrap: "wrap"}}>
            <label>Registros por página <select value={limiteHistorico} onChange={e => {setLimiteHistorico(Number(e.target.value)); setPaginaHistorico(1);}}>{[10,25,50].map(n => <option key={n}>{n}</option>)}</select></label>
            <button type="button" disabled={paginaAtual === 1} onClick={() => setPaginaHistorico(paginaAtual - 1)}>Anterior</button>
            <span>Página {paginaAtual} de {paginasHistorico} · {historico.length ? (paginaAtual - 1) * limiteHistorico + 1 : 0}–{Math.min(paginaAtual * limiteHistorico, historico.length)} de {historico.length} registros</span>
            <button type="button" disabled={paginaAtual >= paginasHistorico} onClick={() => setPaginaHistorico(paginaAtual + 1)}>Próxima</button>
          </div>
          <form onSubmit={registrarAtendimento} className="grade-form" style={{ marginTop: 12 }}>
            <Campo rotulo="Canal">
              <select value={atendimento.canal} onChange={(e) => setAtendimento({ ...atendimento, canal: e.target.value })}>
                {["Telefone", "E-mail", "Presencial"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Imóvel abordado">
              <select value={atendimento.imovelId} onChange={(e) => setAtendimento({ ...atendimento, imovelId: e.target.value })}>
                <option value="">Nenhum</option>
                {dados.imoveis.map((imovel) => <option key={imovel.id} value={imovel.id}>{imovel.titulo}</option>)}
              </select>
            </Campo>
            <div className="cheio">
              <Campo rotulo="Descrição"><textarea value={atendimento.descricao} onChange={(e) => setAtendimento({ ...atendimento, descricao: e.target.value })} required /></Campo>
            </div>
            <button className="botao secundario" type="submit">Registrar atendimento</button>
          </form>
        </article>
      ) : null}
    </>
  );
}
