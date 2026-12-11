import {Disponibilidade} from "../components/Disponibilidade";
import {api} from "../services/api";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useDados } from "../hooks/useDados";
import { dataHora, mascararTelefone, registrarLog, emailValido, telefoneValido } from "../utils/formatar";
import { Cabecalho, Campo, Selo } from "../components/Interface";

export function CorretorForm() {
  const { id } = useParams();
  const { dados, atualizar } = useDados();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const atual = dados.corretores.find(item=>item.id===Number(id));
  const [form, setForm] = useState(atual ? { ...atual } : { usuarioId: "", nome: "", email: "", senha: "", creci: "", telefone: "", ativo: true });
  const [erro, setErro] = useState("");
  const [candidatos,setCandidatos]=useState([]);useEffect(()=>{api("/corretores/candidatos").then(x=>setCandidatos(x.map(u=>({...u,id:u.id_usuario})))).catch(e=>setErro(e.message))},[]);
  if (id && !atual) return <p className="vazio">Corretor não encontrado.</p>;
  const clientes = atual ? dados.clientes.filter((item) => item.corretorId === atual.id) : [];
  const visitas = atual ? dados.visitas.filter((item) => item.corretorId === atual.id) : [];

  async function salvar(evento){evento.preventDefault();try{const body={creci:form.creci,telefone:form.telefone,...(!atual?{id_usuario:Number(form.usuarioId)}:{})};await api(atual?`/corretores/${atual.id}`:'/corretores',atual?'PATCH':'POST',body);await atualizar();navegar('/corretores')}catch(e){setErro(e.message)}}
  return (
    <>
      <Cabecalho titulo={atual ? atual.nome : "Novo corretor"} descricao="Preencha os dados pessoais e profissionais do corretor." />
      <form className="painel-bloco" onSubmit={salvar}>
        {erro && <div className="auth-message">{erro}</div>}
        <div className="grade-form">
          <Campo rotulo="Usuário corretor">{atual?<input value={atual.nome} disabled/>:<select required value={form.usuarioId} onChange={e=>setForm({...form,usuarioId:e.target.value})}><option value="">Selecione uma conta criada em Usuários</option>{candidatos.filter(u=>!dados.corretores.some(c=>c.usuarioId===u.id)).map(u=><option key={u.id} value={u.id}>{u.nome}</option>)}</select>}</Campo>
          
          
          <Campo rotulo="CRECI"><input value={form.creci} onChange={(e) => setForm({ ...form, creci: e.target.value })} required /></Campo>
          <Campo rotulo="Telefone"><input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: mascararTelefone(e.target.value) })} required /></Campo>
          <label className="check-linha">
            <input type="checkbox" checked={form.ativo} disabled />
            Corretor ativo
          </label>
        </div>
        <div className="grupo-botoes" style={{ marginTop: 16 }}>
          <button className="botao" type="submit">{atual ? "Salvar alterações" : "Cadastrar corretor"}</button>
          <Link className="link-botao secundario" to="/corretores">Voltar</Link>
        </div>
      </form>
      {atual && <Disponibilidade id={atual.id}/>}
      {atual && <section className="grade-duas" style={{ marginTop: 16 }}>
        <article className="painel-bloco">
          <h2>Clientes</h2>
          <ul className="lista-simples">
            {clientes.map((item) => <li key={item.id}><Link to={`/clientes/${item.id}`}>{item.nome}</Link><span>{item.origem}</span></li>)}
            {clientes.length === 0 ? <li>Nenhum cliente vinculado.</li> : null}
          </ul>
        </article>
        <article className="painel-bloco">
          <h2>Visitas</h2>
          <ul className="lista-simples">
            {visitas.map((item) => (
              <li key={item.id}>
                <span>{dataHora(item.inicio)}</span>
                <Selo valor={item.status} />
              </li>
            ))}
          </ul>
        </article>
      </section>}
    </>
  );
}
