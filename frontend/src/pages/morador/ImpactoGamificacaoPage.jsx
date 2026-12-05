import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function ImpactoGamificacaoPage() {
  return (
    <ModulePlaceholder
      titulo="Impacto Ambiental e Gamificação"
      integrante="Integrante 4 — Módulo 4 (Impacto e Gamificação)"
      descricao="Painel com o volume reciclado, economia estimada de CO₂, pontos acumulados por coletas concluídas e ranking de engajamento."
      requisitos={[
        'RF12 — Calcular e exibir o impacto ambiental estimado do morador (kg reciclados e CO₂ evitado).',
        'RF13 — Atribuir pontos ao morador por cada coleta concluída.',
        'RF14 — Exibir um ranking dos moradores com mais pontos.',
      ]}
      endpoints={[
        'GET /api/impacto/meu (protegido: JWT + perfil MORADOR)',
        'GET /api/impacto/ranking (protegido: JWT + perfil MORADOR)',
      ]}
      tabelas={['usuarios', 'coletas', 'coleta_materiais', 'tipos_material', 'historico_pontos']}
    />
  );
}
