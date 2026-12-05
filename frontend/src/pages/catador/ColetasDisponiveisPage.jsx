import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function ColetasDisponiveisPage() {
  return (
    <ModulePlaceholder
      titulo="Coletas Disponíveis"
      integrante="Integrante 3 — Módulo 3 (Gestão de Coletas)"
      descricao="Lista de solicitações pendentes feitas por moradores, com filtro por bairro e ação para aceitar a coleta."
      requisitos={[
        'RF08 — Exibir ao catador lista de coletas disponíveis (pendentes), permitindo filtrá-las por bairro.',
        'RF09 — Permitir que o catador aceite uma coleta disponível.',
      ]}
      endpoints={[
        'GET /api/coletas/disponiveis?bairro=... (protegido: JWT + perfil CATADOR)',
        'PATCH /api/coletas/:id/aceitar (protegido: JWT + perfil CATADOR)',
      ]}
      tabelas={['coletas', 'coleta_materiais', 'tipos_material', 'usuarios']}
    />
  );
}
