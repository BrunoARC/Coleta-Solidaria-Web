import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';
import { rotaInicialPorPerfil } from './utils/rotas';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { MoradorDashboardPage } from './pages/morador/MoradorDashboardPage';
import { AgendarColetaPage } from './pages/morador/AgendarColetaPage';
import { MinhasColetasPage } from './pages/morador/MinhasColetasPage';
import { ImpactoGamificacaoPage } from './pages/morador/ImpactoGamificacaoPage';
import { EducacaoPontosPage } from './pages/morador/EducacaoPontosPage';
import { CatadorDashboardPage } from './pages/catador/CatadorDashboardPage';
import { ColetasDisponiveisPage } from './pages/catador/ColetasDisponiveisPage';
import { HistoricoColetasPage } from './pages/catador/HistoricoColetasPage';

function HomeRedirect() {
  const { estaAutenticado, usuario, carregando } = useAuth();

  if (carregando) {
    return <div className="tela-carregando">Carregando...</div>;
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={rotaInicialPorPerfil(usuario.perfil)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          {/* Rotas públicas (redirecionam se o usuário já estiver logado) */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<RegisterPage />} />
          </Route>

          {/* Rotas protegidas exclusivas do perfil MORADOR (RF04) */}
          <Route element={<ProtectedRoute perfisPermitidos={['MORADOR']} />}>
            <Route element={<Layout />}>
              <Route path="/morador" element={<MoradorDashboardPage />} />
              <Route path="/morador/agendar" element={<AgendarColetaPage />} />
              <Route path="/morador/coletas" element={<MinhasColetasPage />} />
              <Route path="/morador/impacto" element={<ImpactoGamificacaoPage />} />
              <Route path="/morador/educacao" element={<EducacaoPontosPage />} />
            </Route>
          </Route>

          {/* Rotas protegidas exclusivas do perfil CATADOR (RF04) */}
          <Route element={<ProtectedRoute perfisPermitidos={['CATADOR']} />}>
            <Route element={<Layout />}>
              <Route path="/catador" element={<CatadorDashboardPage />} />
              <Route path="/catador/disponiveis" element={<ColetasDisponiveisPage />} />
              <Route path="/catador/historico" element={<HistoricoColetasPage />} />
            </Route>
          </Route>

          {/* Página de acesso negado (403) e rota não encontrada (404) */}
          <Route path="/acesso-negado" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
