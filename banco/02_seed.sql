-- ============================================================================
-- Coleta Solidária — Dados Iniciais (Seed)
-- Atende ao RNF03: guia de separação de materiais e cooperativas/pontos de coleta
-- ============================================================================

-- Guia de Separação de Materiais (RF05, RF12, RF15)
-- Fatores estimados de economia de CO2 (kg CO2e por kg reciclado) baseados em referências ambientais
INSERT INTO tipos_material (slug, nome, icone, cor, descricao, dicas_separacao, fator_co2_por_kg)
VALUES
    (
        'plastico',
        'Plástico',
        'bottle',
        '#d32f2f',
        'Garrafas PET, embalagens de produtos de limpeza, potes alimentícios, sacolas limpas e tampas plásticas.',
        'Esvazie e enxágue levemente as embalagens para retirar restos de alimentos ou líquidos. Amasse garrafas PET para reduzir o volume.',
        1.50
    ),
    (
        'papel',
        'Papel',
        'newspaper',
        '#1976d2',
        'Jornais, revistas, folhas de caderno, caixas de papelão, envelopes e embalagens longa vida limpas.',
        'Mantenha o papel seco e limpo. Desmonte caixas de papelão. Não inclua papel higiênico, guardanapos engordurados ou papel carbono.',
        0.90
    ),
    (
        'vidro',
        'Vidro',
        'wine-glass',
        '#388e3c',
        'Garrafas de bebidas, potes de conservas e frascos de vidro em geral.',
        'Lave os recipientes e retire as tampas. Se houver vidro quebrado, embale em jornal grosso ou caixa de papelão identificada para proteger o catador.',
        0.30
    ),
    (
        'metal',
        'Metal',
        'can',
        '#fbc02d',
        'Latinhas de alumínio, latas de alimentos em conserva, tampas metálicas, ferragens e panelas sem cabo plástico.',
        'Limpe resíduos de alimentos e, se possível, amasse as latinhas de alumínio. Atenção a bordas cortantes em latas abertas.',
        4.50
    ),
    (
        'eletronico',
        'Eletrônico',
        'cpu',
        '#7b1fa2',
        'Celulares antigos, carregadores, cabos, teclados, mouses, placas eletrônicas e pequenos eletrodomésticos.',
        'Nunca descarte no lixo comum. Armazene em local seco e separado, evitando quebrar telas ou baterias.',
        2.80
    )
ON CONFLICT (slug) DO NOTHING;

-- Cooperativas Parceiras e Pontos de Coleta em Fortaleza (RF16)
INSERT INTO pontos_coleta (nome, tipo, endereco, bairro, horario_funcionamento, telefone, materiais_aceitos, descricao)
VALUES
    (
        'CATPICI — Cooperativa dos Agentes de Transformação da Cadeia Produtiva Industrial do Ceará',
        'COOPERATIVA',
        'Rua Pernambuco, 1250',
        'Pici',
        'Segunda a Sexta, 08h às 17h',
        '(85) 3290-0001',
        'Plástico, Papel, Vidro, Metal',
        'Cooperativa referência em Fortaleza na organização de catadores, triagem e comercialização de materiais recicláveis.'
    ),
    (
        'Rede de Catadores de Resíduos Sólidos Recicláveis do Ceará',
        'COOPERATIVA',
        'Av. José Bastos, 2340',
        'Rodolfo Teófilo',
        'Segunda a Sexta, 08h às 16h30',
        '(85) 3281-0002',
        'Plástico, Papel, Vidro, Metal, Eletrônico',
        'Articulação de associações e cooperativas de catadores promovendo inclusão socioeconômica e coleta solidária.'
    ),
    (
        'Ecoponto Bairro de Fátima',
        'ECOPONTO',
        'Rua Luciano Carneiro, s/n (esquina com Rua Jorge Dumar)',
        'Fátima',
        'Segunda a Sábado, 08h às 12h e 14h às 17h',
        '(85) 156',
        'Plástico, Papel, Vidro, Metal, Eletrônico',
        'Ponto municipal de entrega voluntária de resíduos recicláveis e pequenos volumes.'
    ),
    (
        'Ecoponto Benfica',
        'ECOPONTO',
        'Av. Carapinima, 1800',
        'Benfica',
        'Segunda a Sábado, 08h às 12h e 14h às 17h',
        '(85) 156',
        'Plástico, Papel, Vidro, Metal',
        'Espaço estruturado para recebimento de materiais recicláveis separados pela população.'
    ),
    (
        'Ecoponto Varjota / Aldeota',
        'ECOPONTO',
        'Rua Meruoca, 150',
        'Varjota',
        'Segunda a Sábado, 08h às 12h e 14h às 17h',
        '(85) 156',
        'Plástico, Papel, Vidro, Metal, Eletrônico',
        'Ponto de entrega voluntária que atende moradores da região da Aldeota, Varjota e Meireles.'
    ),
    (
        'Cooperativa Recicla Messejana',
        'COOPERATIVA',
        'Rua Pergentino Maia, 480',
        'Messejana',
        'Segunda a Sexta, 07h30 às 17h',
        '(85) 3274-0003',
        'Plástico, Papel, Metal, Vidro',
        'Cooperativa comunitária atuante na zona sul de Fortaleza com foco em triagem solidária.'
    )
ON CONFLICT (nome) DO NOTHING;
