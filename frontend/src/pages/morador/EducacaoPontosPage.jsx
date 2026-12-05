import { ModulePlaceholder } from '../../components/ModulePlaceholder';

export function EducacaoPontosPage() {
  return (
    <ModulePlaceholder
      titulo="Educação Ambiental, Pontos de Coleta e IA"
      integrante="Integrante 5 — Módulo 5 (Informações, Educação e IA)"
      descricao="Guia de separação de materiais recicláveis, lista de cooperativas e ecopontos em Fortaleza e funcionalidade integrada a LLM via backend."
      requisitos={[
        'RF15 — Exibir guia de separação de materiais recicláveis com descrição e ícone por categoria.',
        'RF16 — Exibir informações sobre pontos de coleta e cooperativas parceiras em Fortaleza.',
        'RF17 — Oferecer funcionalidade com modelo de linguagem (LLM) chamada exclusivamente pelo backend.',
      ]}
      endpoints={[
        'GET /api/educacao/guia (protegido: JWT)',
        'GET /api/educacao/pontos-coleta (protegido: JWT)',
        'POST /api/educacao/assistente-ia (protegido: JWT)',
      ]}
      tabelas={['tipos_material (já populada via seed)', 'pontos_coleta (já populada via seed)']}
    />
  );
}
