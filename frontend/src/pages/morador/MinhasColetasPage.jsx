import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function MinhasColetasPage() {
  return (
    <ModulePlaceholder
      titulo="Minhas Coletas"
      integrante="Integrante 2 — Módulo 2 (Agendamento de Coleta)"
      descricao="Listagem das coletas agendadas pelo morador autenticado, exibindo status e opção de cancelar solicitações pendentes."
      requisitos={[
        'RF06 — Exibir ao morador suas coletas agendadas com seus respectivos status (pendente, aceita, concluída, cancelada).',
        'RF07 — Permitir que o morador cancele uma coleta pendente.',
      ]}
      endpoints={[
        'GET /api/coletas/minhas (protegido: JWT + perfil MORADOR)',
        'PATCH /api/coletas/:id/cancelar (protegido: JWT + perfil MORADOR)',
      ]}
      tabelas={['coletas', 'coleta_materiais', 'tipos_material']}
    />
  );
}
