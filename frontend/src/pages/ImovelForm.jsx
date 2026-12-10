import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { mascararCep, proximoId, registrarLog, cepValido } from "../utils/formatar";
import { Cabecalho, Campo } from "../components/Interface";

const TIPOS = ["Casa", "Apartamento", "Terreno", "Sala Comercial", "Kitnet"];
const CARACTERISTICAS = ["Piscina", "Varanda", "Elevador", "Quintal", "Garagem coberta", "Área de lazer"];
const VAZIO = {
  titulo: "",
  descricao: "",
  tipo: "Casa",
  finalidade: "Venda",
  valor: "",
  situacao: "Disponível",
  proprietarioId: "",
  corretorId: "",
  quartos: 0,
  banheiros: 0,
  vagas: 0,
  area: "",
  caracteristicas: [],
  endereco: { cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "Arcoverde", uf: "PE" },
};

export function ImovelForm() {
  const { id } = useParams();
  const { dados, alterar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.imoveis.find((item) => item.id === Number(id));
  const [form, setForm] = useState(atual ? { ...atual, valor: String(atual.valor), area: String(atual.area || "") } : {
    ...VAZIO,
    corretorId: usuario.perfil === "Corretor" ? usuario.id : "",
  });
  const [erro, setErro] = useState("");
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [imagem, setImagem] = useState(atual?.imagem || "");
  const corretores = dados.usuarios.filter((item) => item.perfil === "Corretor" && item.ativo);
  const podeTrocarCorretor = usuario.perfil !== "Corretor";

  function alterarCampo(campo, valor) {
    setForm((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function alterarEndereco(campo, valor) {
    setForm((anterior) => ({ ...anterior, endereco: { ...anterior.endereco, [campo]: valor } }));
  }

  async function buscarCep() {
    const cep = form.endereco.cep.replace(/\D/g, "");
    if (!cep) return;
    if (!cepValido(cep)) { setErro("Informe um CEP válido com 8 números."); return; }
    setBuscandoCep(true);
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!resposta.ok) throw new Error("Falha ao consultar o CEP.");
      const endereco = await resposta.json();
      if (endereco.erro) { setErro("CEP não encontrado. Confira os números informados."); return; }
      setForm(anterior => ({ ...anterior, endereco: { ...anterior.endereco, logradouro: endereco.logradouro || anterior.endereco.logradouro, bairro: endereco.bairro || anterior.endereco.bairro, cidade: endereco.localidade || anterior.endereco.cidade, uf: endereco.uf || anterior.endereco.uf } }));
      setErro("");
    } catch { setErro("Não foi possível consultar o CEP agora. Preencha o endereço manualmente."); }
    finally { setBuscandoCep(false); }
  }

  function alternarCaracteristica(nome) {
    setForm((anterior) => {
      const existe = anterior.caracteristicas.includes(nome);
      return {
        ...anterior,
        caracteristicas: existe
          ? anterior.caracteristicas.filter((item) => item !== nome)
          : [...anterior.caracteristicas, nome],
      };
    });
  }

  function selecionarImagem(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) { setErro("Selecione um arquivo de imagem válido."); return; }
    if (arquivo.size > 3 * 1024 * 1024) { setErro("A imagem deve ter no máximo 3 MB."); return; }
    const leitor = new FileReader();
    leitor.onload = () => setImagem(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  }

  function salvar(evento) {
    evento.preventDefault();
    if (!form.titulo.trim() || !form.endereco.logradouro.trim() || !form.endereco.bairro.trim() || !form.proprietarioId || !form.corretorId) {
      setErro("Preencha título, endereço, proprietário e corretor responsável.");
      return;
    }
    const valorInformado = String(form.valor ?? "").trim().replace(",", ".");
    const valorNumerico = Number(valorInformado);
    if (!valorInformado || !Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      setErro("Informe um valor do imóvel maior que zero.");
      return;
    }
    if (!cepValido(form.endereco.cep)) { setErro("Informe um CEP válido com 8 números."); return; }
    if (form.finalidade === "Venda" && form.situacao === "Alugado") { setErro("Um imóvel com finalidade Venda não pode estar com situação Alugado."); return; }
    if (form.finalidade === "Locação" && form.situacao === "Vendido") { setErro("Um imóvel com finalidade Locação não pode estar com situação Vendido."); return; }
    alterar((base) => {
      const registro = {
        ...form,
        imagem,
        valor: valorNumerico,
        area: form.area ? Number(form.area) : null,
        proprietarioId: Number(form.proprietarioId),
        corretorId: Number(form.corretorId),
        quartos: Number(form.quartos),
        banheiros: Number(form.banheiros),
        vagas: Number(form.vagas),
        atualizadoEm: new Date().toISOString(),
      };
      if (atual) {
        const indice = base.imoveis.findIndex((item) => item.id === atual.id);
        if (base.imoveis[indice].situacao !== registro.situacao) {
          base.historicosSituacao.unshift({
            id: proximoId(base.historicosSituacao),
            imovelId: atual.id,
            anterior: base.imoveis[indice].situacao,
            nova: registro.situacao,
            usuarioNome: usuario.nome,
            dataHora: new Date().toISOString(),
          });
        }
        base.imoveis[indice] = { ...base.imoveis[indice], ...registro };
        registrarLog(base, usuario, "IMOVEL", atual.id, "UPDATE", `Atualizou o imóvel ${registro.titulo}.`);
      } else {
        const novoId = proximoId(base.imoveis);
        base.imoveis.unshift({ ...registro, id: novoId, ativo: true, criadoEm: new Date().toISOString() });
        registrarLog(base, usuario, "IMOVEL", novoId, "INSERT", `Cadastrou o imóvel ${registro.titulo}.`);
      }
    });
    navegar("/imoveis");
  }

  function excluir() {
    if (!atual || !window.confirm("Excluir este imóvel da demonstração?")) return;
    alterar((base) => {
      base.imoveis = base.imoveis.filter((item) => item.id !== atual.id);
      registrarLog(base, usuario, "IMOVEL", atual.id, "DELETE", `Excluiu o imóvel ${atual.titulo}.`);
    });
    navegar("/imoveis");
  }

  return (
    <>
      <Cabecalho titulo={atual ? "Editar imóvel" : "Cadastrar imóvel"} descricao="Dados cadastrais, endereço, finalidade e responsável." />
      <form className="painel-bloco" onSubmit={salvar}>
        {erro ? <div className="mensagem">{erro}</div> : null}
        <div className="grade-form">
          <Campo rotulo="Título"><input value={form.titulo} onChange={(e) => alterarCampo("titulo", e.target.value)} required /></Campo>
          <Campo rotulo="Tipo">
            <select value={form.tipo} onChange={(e) => alterarCampo("tipo", e.target.value)}>
              {TIPOS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Finalidade">
            <select value={form.finalidade} onChange={(e) => alterarCampo("finalidade", e.target.value)}>
              {["Venda", "Locação", "Ambas"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Situação">
            <select value={form.situacao} onChange={(e) => alterarCampo("situacao", e.target.value)}>
              {["Disponível", "Reservado", "Vendido", "Alugado"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Valor"><input type="number" min="0" step="0.01" value={form.valor} onChange={(e) => alterarCampo("valor", e.target.value)} required /></Campo>
          <Campo rotulo="Área (m²)"><input type="number" min="0" step="0.01" value={form.area} onChange={(e) => alterarCampo("area", e.target.value)} /></Campo>
          <Campo rotulo="Quartos"><input type="number" min="0" value={form.quartos} onChange={(e) => alterarCampo("quartos", e.target.value)} /></Campo>
          <Campo rotulo="Banheiros"><input type="number" min="0" value={form.banheiros} onChange={(e) => alterarCampo("banheiros", e.target.value)} /></Campo>
          <Campo rotulo="Vagas"><input type="number" min="0" value={form.vagas} onChange={(e) => alterarCampo("vagas", e.target.value)} /></Campo>
          <Campo rotulo="Proprietário">
            <select value={form.proprietarioId} onChange={(e) => alterarCampo("proprietarioId", e.target.value)} required>
              <option value="">Selecione</option>
              {dados.proprietarios.filter((item) => item.ativo).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Corretor responsável">
            <select value={form.corretorId} onChange={(e) => alterarCampo("corretorId", e.target.value)} disabled={!podeTrocarCorretor} required>
              <option value="">Selecione</option>
              {corretores.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
          </Campo>
          <Campo rotulo="CEP"><input value={form.endereco.cep} inputMode="numeric" maxLength={9} onChange={(e) => alterarEndereco("cep", mascararCep(e.target.value))} onBlur={buscarCep} required />{buscandoCep ? <small>Consultando CEP...</small> : null}</Campo>
          <Campo rotulo="Logradouro"><input value={form.endereco.logradouro} onChange={(e) => alterarEndereco("logradouro", e.target.value)} required /></Campo>
          <Campo rotulo="Número"><input value={form.endereco.numero} onChange={(e) => alterarEndereco("numero", e.target.value)} required /></Campo>
          <Campo rotulo="Bairro"><input value={form.endereco.bairro} onChange={(e) => alterarEndereco("bairro", e.target.value)} required /></Campo>
          <Campo rotulo="Cidade"><input value={form.endereco.cidade} onChange={(e) => alterarEndereco("cidade", e.target.value)} required /></Campo>
          <Campo rotulo="UF"><input value={form.endereco.uf} maxLength={2} onChange={(e) => alterarEndereco("uf", e.target.value.toUpperCase())} required /></Campo>
          <div className="cheio">
            <div className="image-upload-panel">
              <div><strong>Imagens do imóvel</strong><p>Adicione uma foto principal para identificar o imóvel na listagem.</p></div>
              <label className="image-upload-button">+ Adicionar imagem<input type="file" accept="image/*" onChange={selecionarImagem} /></label>
              {imagem ? <div className="property-image-preview"><img src={imagem} alt="Prévia do imóvel"/><button type="button" className="btn btn-danger" onClick={() => setImagem("")}>Remover imagem</button></div> : <div className="image-upload-empty">▧ &nbsp; Arraste uma imagem ou clique em Adicionar imagem</div>}
            </div>
          </div>
          <div className="cheio">
            <Campo rotulo="Descrição"><textarea value={form.descricao} onChange={(e) => alterarCampo("descricao", e.target.value)} /></Campo>
          </div>
          <div className="cheio">
            <span>Características</span>
            <div className="checks">
              {CARACTERISTICAS.map((item) => (
                <label key={item}>
                  <input type="checkbox" checked={form.caracteristicas.includes(item)} onChange={() => alternarCaracteristica(item)} />
                  {item}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">Salvar</button>
          <Link className="link-botao secundario" to="/imoveis">Cancelar</Link>
          {atual ? <button className="botao perigo" type="button" onClick={excluir}>Excluir</button> : null}
        </div>
      </form>
    </>
  );
}
