import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cadastrarUsuario } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [perfil, setPerfil] = useState('MORADOR');
  const [errosCampos, setErrosCampos] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  // RNF06 — Validação no frontend antes de enviar à API
  function validarFormulario() {
    const erros = {};
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();

    if (!nomeLimpo || nomeLimpo.length < 3) {
      erros.nome = 'O nome deve ter pelo menos 3 caracteres.';
    }
    if (!emailLimpo || !EMAIL_REGEX.test(emailLimpo)) {
      erros.email = 'Informe um endereço de e-mail válido.';
    }
    if (!senha || senha.length < 6) {
      erros.senha = 'A senha deve ter pelo menos 6 caracteres.';
    }
    if (senha !== confirmarSenha) {
      erros.confirmarSenha = 'As senhas não conferem.';
    }
    if (perfil !== 'MORADOR' && perfil !== 'CATADOR') {
      erros.perfil = 'Selecione um perfil válido.';
    }

    setErrosCampos(erros);
    return Object.keys(erros).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErroGeral('');

    if (!validarFormulario()) {
      return;
    }

    setEnviando(true);
    try {
      await cadastrarUsuario({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        perfil,
      });

      navigate('/login', {
        replace: true,
        state: { cadastroSucesso: true, email: email.trim().toLowerCase() },
      });
    } catch (err) {
      if (err.detalhes) {
        setErrosCampos(err.detalhes);
      }
      setErroGeral(err.message || 'Não foi possível concluir o cadastro.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-container">
      <section className="card">
        <h1>Criar conta</h1>
        <p className="texto-secundario">
          Cadastre-se no Coleta Solidária escolhendo o seu perfil de atuação.
        </p>

        {erroGeral && (
          <div className="alerta alerta-erro" role="alert">
            {erroGeral}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grupo">
            <label htmlFor="nome">Nome completo</label>
            <input
              id="nome"
              name="nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Maria da Silva"
              autoComplete="name"
              required
            />
            {errosCampos.nome && <span className="erro-campo">{errosCampos.nome}</span>}
          </div>

          <div className="form-grupo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maria@exemplo.com"
              autoComplete="email"
              required
            />
            {errosCampos.email && <span className="erro-campo">{errosCampos.email}</span>}
          </div>

          <div className="form-grupo">
            <label>Perfil de usuário</label>
            <div className="perfil-opcoes">
              <label className={`perfil-opcao ${perfil === 'MORADOR' ? 'selecionado' : ''}`}>
                <span>
                  <input
                    type="radio"
                    name="perfil"
                    value="MORADOR"
                    checked={perfil === 'MORADOR'}
                    onChange={(e) => setPerfil(e.target.value)}
                  />
                  Morador
                </span>
                <small>Agendar descartes e acompanhar impacto ambiental</small>
              </label>

              <label className={`perfil-opcao ${perfil === 'CATADOR' ? 'selecionado' : ''}`}>
                <span>
                  <input
                    type="radio"
                    name="perfil"
                    value="CATADOR"
                    checked={perfil === 'CATADOR'}
                    onChange={(e) => setPerfil(e.target.value)}
                  />
                  Catador
                </span>
                <small>Visualizar, aceitar e concluir coletas em Fortaleza</small>
              </label>
            </div>
            {errosCampos.perfil && <span className="erro-campo">{errosCampos.perfil}</span>}
          </div>

          <div className="form-grupo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              autoComplete="new-password"
              required
            />
            {errosCampos.senha && <span className="erro-campo">{errosCampos.senha}</span>}
          </div>

          <div className="form-grupo">
            <label htmlFor="confirmarSenha">Confirmar senha</label>
            <input
              id="confirmarSenha"
              name="confirmarSenha"
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Repita sua senha"
              autoComplete="new-password"
              required
            />
            {errosCampos.confirmarSenha && (
              <span className="erro-campo">{errosCampos.confirmarSenha}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primario btn-bloco" disabled={enviando}>
            {enviando ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <p className="rodape-auth">
          Já possui conta? <Link to="/login">Fazer login</Link>
        </p>
      </section>
    </div>
  );
}
