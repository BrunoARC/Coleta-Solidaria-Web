import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function HistoricoColetasPage() {
  return (
    <ModulePlaceholder
      titulo="Histórico e Conclusão de Coletas"
      integrante="Integrante 3 — Módulo 3 (Gestão de Coletas)"
      descricao="Registro de conclusão das coletas aceitas (com peso em kg por tipo de material) e histórico com total recolhido."
      requisitos={[
        'RF10 — Permitir que o catador marque uma coleta aceita como concluída, informando o peso (em kg) recolhido de cada tipo de material.',
        'RF11 — Exibir ao catador o histórico de coletas que realizou, com o total de material recolhido.',
      ]}
      endpoints={[
        'PATCH /api/coletas/:id/concluir (protegido: JWT + perfil CATADOR)',
        'GET /api/coletas/historico (protegido: JWT + perfil CATADOR)',
      ]}
      tabelas={['coletas', 'coleta_materiais', 'tipos_material', 'historico_pontos']}
    />
  );
}
