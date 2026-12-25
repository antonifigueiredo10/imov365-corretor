/* IMOV365 Corretor · listas fixas (iguais às do IMOV365) */
const FASES = [
  { k: 'cadastro',     n: 'Cadastro',               sla: 2 },
  { k: 'operacional',  n: 'Análise operacional',    sla: 2 },
  { k: 'credito',      n: 'Análise de crédito',     sla: 5 },
  { k: 'engenharia',   n: 'Engenharia',             sla: 7 },
  { k: 'montagem',     n: 'Montagem',               sla: 3 },
  { k: 'conformidade', n: 'Conformidade',           sla: 3 },
  { k: 'agencia',      n: 'Agência',                sla: 5 },
  { k: 'cartorio',     n: 'Cartório',               sla: 15 },
  { k: 'obra',         n: 'Acompanhamento de obra', sla: 90 }
];
const ETAPAS_CRM = ['Novo lead', 'Primeiro contato', 'Simulação', 'Documentação', 'Convertido', 'Perdido'];
const BANCOS = ['Caixa', 'Itaú', 'Bradesco', 'Santander', 'Banco do Brasil', 'Inter'];
const DOCS_PADRAO = ['RG e CPF', 'Comprovante de estado civil', 'Comprovante de residência', 'Comprovante de renda (3 últimos)', 'Extrato do FGTS', 'Declaração de IR', 'Carteira de trabalho', 'Matrícula do imóvel'];
const RESPONSAVEIS = ['Ana Ribeiro', 'Bruno Matos', 'Carla Nunes', 'Diego Prado'];

