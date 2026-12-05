import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function AgendarColetaPage() {
  return (
    <ModulePlaceholder
      titulo="Agendar Coleta"
      integrante="Integrante 2 — Módulo 2 (Agendamento de Coleta)"
      descricao="Formulário para o morador agendar uma coleta informando endereço, bairro, data/horário preferido e tipos de materiais."
      requisitos={[
        'RF05 — Permitir que o morador agende uma coleta com endereço, bairro, data/horário e materiais (plástico, papel, vidro, metal, eletrônico).',
      ]}
      endpoints={['POST /api/coletas (protegido: JWT + perfil MORADOR)']}
      tabelas={['coletas', 'coleta_materiais', 'tipos_material']}
    />
  );
}
