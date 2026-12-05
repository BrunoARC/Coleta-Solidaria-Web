-- ============================================================================
-- Coleta Solidária — Schema do Banco de Dados Relacional (PostgreSQL)
-- Atende ao RNF03 e dá suporte aos Módulos 1 a 5 (RF01 a RF17)
-- ============================================================================

-- 1. Usuários (Módulo 1: RF01, RF02, RF04 | Módulo 4: RF13, RF14)
-- A unicidade de e-mail case-insensitive é garantida pelo índice único em LOWER(email) abaixo.
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) NOT NULL CHECK (perfil IN ('MORADOR', 'CATADOR')),
    pontos INTEGER NOT NULL DEFAULT 0 CHECK (pontos >= 0),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tipos de Materiais Recicláveis (Módulos 2, 3, 4 e 5: RF05, RF10, RF12, RF15)
CREATE TABLE IF NOT EXISTS tipos_material (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(30) NOT NULL UNIQUE,
    nome VARCHAR(60) NOT NULL UNIQUE,
    icone VARCHAR(50) NOT NULL,
    cor VARCHAR(20) NOT NULL DEFAULT '#2e7d32',
    descricao TEXT NOT NULL,
    dicas_separacao TEXT NOT NULL,
    fator_co2_por_kg NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (fator_co2_por_kg >= 0)
);

-- 3. Coletas Agendadas (Módulos 2 e 3: RF05 a RF11)
CREATE TABLE IF NOT EXISTS coletas (
    id SERIAL PRIMARY KEY,
    morador_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    catador_id INTEGER REFERENCES usuarios(id) ON DELETE RESTRICT,
    endereco VARCHAR(255) NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    data_hora_preferida TIMESTAMP NOT NULL,
    observacoes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE'
        CHECK (status IN ('PENDENTE', 'ACEITA', 'CONCLUIDA', 'CANCELADA')),
    pontos_atribuidos INTEGER NOT NULL DEFAULT 0 CHECK (pontos_atribuidos >= 0),
    aceita_em TIMESTAMP,
    concluida_em TIMESTAMP,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_coletas_status_catador CHECK (
        (status = 'PENDENTE' AND catador_id IS NULL)
        OR (status IN ('ACEITA', 'CONCLUIDA') AND catador_id IS NOT NULL)
        OR (status = 'CANCELADA')
    )
);

-- 4. Materiais de cada Coleta (N:N entre coletas e tipos_material — RF05 e RF10)
CREATE TABLE IF NOT EXISTS coleta_materiais (
    id SERIAL PRIMARY KEY,
    coleta_id INTEGER NOT NULL REFERENCES coletas(id) ON DELETE CASCADE,
    tipo_material_id INTEGER NOT NULL REFERENCES tipos_material(id) ON DELETE RESTRICT,
    peso_kg NUMERIC(8, 2) CHECK (peso_kg IS NULL OR peso_kg >= 0),
    UNIQUE (coleta_id, tipo_material_id)
);

-- 5. Histórico de Pontos / Gamificação (Módulo 4: RF13, RF14)
CREATE TABLE IF NOT EXISTS historico_pontos (
    id SERIAL PRIMARY KEY,
    morador_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    coleta_id INTEGER REFERENCES coletas(id) ON DELETE SET NULL,
    pontos INTEGER NOT NULL CHECK (pontos > 0),
    motivo VARCHAR(200) NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Cooperativas Parceiras e Pontos de Coleta em Fortaleza (Módulo 5: RF16)
CREATE TABLE IF NOT EXISTS pontos_coleta (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL UNIQUE,
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('COOPERATIVA', 'ECOPONTO', 'PONTO_ENTREGA')),
    endereco VARCHAR(255) NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    horario_funcionamento VARCHAR(120),
    telefone VARCHAR(30),
    materiais_aceitos TEXT NOT NULL,
    descricao TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Índices para integridade e consultas frequentes
CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_email_lower ON usuarios (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_usuarios_perfil ON usuarios(perfil);
CREATE INDEX IF NOT EXISTS idx_usuarios_pontos ON usuarios(pontos DESC);
CREATE INDEX IF NOT EXISTS idx_coletas_morador_id ON coletas(morador_id);
CREATE INDEX IF NOT EXISTS idx_coletas_catador_id ON coletas(catador_id);
CREATE INDEX IF NOT EXISTS idx_coletas_status_bairro ON coletas(status, bairro);
CREATE INDEX IF NOT EXISTS idx_coleta_materiais_coleta_id ON coleta_materiais(coleta_id);
CREATE INDEX IF NOT EXISTS idx_historico_pontos_morador_id ON historico_pontos(morador_id);
CREATE INDEX IF NOT EXISTS idx_pontos_coleta_bairro ON pontos_coleta(bairro);
