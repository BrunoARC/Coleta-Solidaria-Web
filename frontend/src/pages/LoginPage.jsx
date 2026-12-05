import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { rotaInicialPorPerfil } from '../utils/rotas';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const cadastroSucesso = Boolean(location.state?.cadastroSucesso);
  const emailInicial = location.state?.email || '';

  const [email, setEmail] = useState(emailInicial);
  const [senha, setSenha] = useState('');
  const [errosCampos, setErrosCampos] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  // RNF06 — Validação no frontend antes de enviar à API
  function validarFormulario() {
    const erros = {};
    const emailLimpo = email.trim();

    if (!emailLimpo || !EMAIL_REGEX.test(emailLimpo)) {
      erros.email = 'Informe um endereço de e-mail válido.';
    }
    if (!senha) {
      erros.senha = 'Informe sua senha.';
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
      const usuario = await login({ email: email.trim(), senha });
      navigate(rotaInicialPorPerfil(usuario.perfil), { replace: true });
    } catch (err) {
      if (err.detalhes) {
        setErrosCampos(err.detalhes);
      }
      setErroGeral(err.message || 'Não foi possível realizar o login.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-container">
      <section className="card">
        <h1>Coleta Solidária</h1>
        <p className="texto-secundario">Entre com sua conta para acessar a plataforma.</p>

        {cadastroSucesso && (
          <div className="alerta alerta-sucesso" role="status">
            Cadastro realizado com sucesso! Faça login para continuar.
          </div>
        )}

        {erroGeral && (
          <div className="alerta alerta-erro" role="alert">
            {erroGeral}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grupo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              autoComplete="email"
              required
            />
            {errosCampos.email && <span className="erro-campo">{errosCampos.email}</span>}
          </div>

          <div className="form-grupo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
            />
            {errosCampos.senha && <span className="erro-campo">{errosCampos.senha}</span>}
          </div>

          <button type="submit" className="btn btn-primario btn-bloco" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="rodape-auth">
          Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
        </p>
      </section>
    </div>
  );
}
