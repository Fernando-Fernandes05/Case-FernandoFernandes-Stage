import { db } from "./index.js";
import {
  areas,
  processes,
  tools,
  people,
  documents,
  processTools,
  processPeople,
  processDocuments,
} from "./schema.js";

/** Popula o banco com dados de exemplo baseados no cenário do case (Área de Pessoas) */
async function seed() {
  console.log("Seeding database...");

  // Áreas
  const [areaPessoas] = db
    .insert(areas)
    .values({ name: "Pessoas", description: "Gestão de pessoas e recursos humanos" })
    .returning().all();
  const [areaFinanceiro] = db
    .insert(areas)
    .values({ name: "Financeiro", description: "Gestão financeira e contabilidade" })
    .returning().all();
  const [areaTI] = db
    .insert(areas)
    .values({ name: "Tecnologia da Informação", description: "Infraestrutura, desenvolvimento e suporte de TI" })
    .returning().all();

  // Ferramentas
  const [trello] = db.insert(tools).values({ name: "Trello", description: "Gestão de tarefas e kanban", category: "Gestão de Projetos" }).returning().all();
  const [notion] = db.insert(tools).values({ name: "Notion", description: "Documentação e wiki corporativa", category: "Documentação" }).returning().all();
  const [excel] = db.insert(tools).values({ name: "Excel", description: "Planilhas e análise de dados", category: "Produtividade" }).returning().all();
  const [sap] = db.insert(tools).values({ name: "SAP", description: "ERP corporativo", category: "ERP" }).returning().all();
  const [gupy] = db.insert(tools).values({ name: "Gupy", description: "Plataforma de recrutamento", category: "RH" }).returning().all();
  const [slack] = db.insert(tools).values({ name: "Slack", description: "Comunicação interna", category: "Comunicação" }).returning().all();
  const [jira] = db.insert(tools).values({ name: "Jira", description: "Gestão de projetos ágeis", category: "Gestão de Projetos" }).returning().all();
  const [github] = db.insert(tools).values({ name: "GitHub", description: "Repositório de código e CI/CD", category: "Desenvolvimento" }).returning().all();

  // Pessoas
  const [ana] = db.insert(people).values({ name: "Ana Silva", role: "Coordenadora de RH", department: "Pessoas", email: "ana.silva@empresa.com" }).returning().all();
  const [carlos] = db.insert(people).values({ name: "Carlos Oliveira", role: "Analista de Recrutamento", department: "Pessoas", email: "carlos.oliveira@empresa.com" }).returning().all();
  const [maria] = db.insert(people).values({ name: "Maria Santos", role: "Gerente Financeiro", department: "Financeiro", email: "maria.santos@empresa.com" }).returning().all();
  const [pedro] = db.insert(people).values({ name: "Pedro Costa", role: "Tech Lead", department: "TI", email: "pedro.costa@empresa.com" }).returning().all();
  const [julia] = db.insert(people).values({ name: "Julia Ferreira", role: "Analista de DP", department: "Pessoas", email: "julia.ferreira@empresa.com" }).returning().all();

  // Documentos
  const [docFluxoRec] = db.insert(documents).values({ title: "Fluxo de Recrutamento", description: "Documento com etapas detalhadas do processo de recrutamento", type: "procedure" }).returning().all();
  const [docGuiaEntrevista] = db.insert(documents).values({ title: "Guia de Entrevista", description: "Roteiro e boas práticas para entrevistas", type: "reference" }).returning().all();
  const [docModeloAvaliacao] = db.insert(documents).values({ title: "Modelo de Avaliação de Performance", description: "Template para avaliação trimestral", type: "form" }).returning().all();
  const [docProcDesligamento] = db.insert(documents).values({ title: "Procedimentos de Desligamento", description: "Checklist e processo de offboarding", type: "procedure" }).returning().all();
  const [docPoliticaViagem] = db.insert(documents).values({ title: "Política de Viagens", description: "Regras para viagens corporativas e reembolso", type: "policy" }).returning().all();

  // === ÁREA DE PESSOAS ===

  // Recrutamento e Seleção
  const [recrutamento] = db.insert(processes).values({ areaId: areaPessoas.id, name: "Recrutamento e Seleção", description: "Processo completo de atração e seleção de talentos", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [defPerfil] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: recrutamento.id, name: "Definição de perfil da vaga", description: "Alinhamento com gestor sobre requisitos da vaga", type: "manual", status: "active", sortOrder: 0 }).returning().all();
  const [divulgacao] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: recrutamento.id, name: "Divulgação da vaga", description: "Publicação em plataformas e redes sociais", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [triagem] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: recrutamento.id, name: "Triagem de currículos", description: "Análise e filtragem de candidatos", type: "systemic", status: "active", sortOrder: 2 }).returning().all();
  const [entrevistas] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: recrutamento.id, name: "Entrevistas", description: "Condução de entrevistas técnicas e comportamentais", type: "manual", status: "active", sortOrder: 3 }).returning().all();
  const [oferta] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: recrutamento.id, name: "Oferta de contratação", description: "Elaboração e envio da proposta ao candidato", type: "manual", status: "active", sortOrder: 4 }).returning().all();

  // Avaliação de Performance
  const [avaliacao] = db.insert(processes).values({ areaId: areaPessoas.id, name: "Avaliação de Performance", description: "Ciclo de avaliação de desempenho dos colaboradores", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [defCriterios] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: avaliacao.id, name: "Definição de critérios de avaliação", description: "Estabelecer OKRs e KPIs por cargo", type: "manual", status: "active", sortOrder: 0 }).returning().all();
  const [aplicacao] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: avaliacao.id, name: "Aplicação de avaliações trimestrais", description: "Execução do ciclo de avaliação a cada trimestre", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [feedbacks] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: avaliacao.id, name: "Feedbacks", description: "Sessões de feedback entre gestor e colaborador", type: "manual", status: "active", sortOrder: 2 }).returning().all();

  // Desligamento
  const [desligamento] = db.insert(processes).values({ areaId: areaPessoas.id, name: "Desligamento", description: "Processo de offboarding de colaboradores", type: "manual", status: "active", sortOrder: 2 }).returning().all();
  const [notificacao] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: desligamento.id, name: "Notificação formal de desligamento", description: "Comunicação oficial ao colaborador", type: "manual", status: "active", sortOrder: 0 }).returning().all();
  const [rescisao] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: desligamento.id, name: "Processamento da rescisão", description: "Cálculos trabalhistas e documentação legal", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [devolucao] = db.insert(processes).values({ areaId: areaPessoas.id, parentId: desligamento.id, name: "Devolução de equipamentos", description: "Recolhimento de notebook, crachá e outros itens", type: "manual", status: "active", sortOrder: 2 }).returning().all();

  // === ÁREA FINANCEIRO ===

  const [contasPagar] = db.insert(processes).values({ areaId: areaFinanceiro.id, name: "Contas a Pagar", description: "Gestão de pagamentos a fornecedores", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [recebimentoNF] = db.insert(processes).values({ areaId: areaFinanceiro.id, parentId: contasPagar.id, name: "Recebimento de Nota Fiscal", description: "Registro de NFs recebidas de fornecedores", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [aprovacaoPag] = db.insert(processes).values({ areaId: areaFinanceiro.id, parentId: contasPagar.id, name: "Aprovação de Pagamento", description: "Validação e aprovação por alçada", type: "manual", status: "active", sortOrder: 1 }).returning().all();
  const [execPagamento] = db.insert(processes).values({ areaId: areaFinanceiro.id, parentId: contasPagar.id, name: "Execução do Pagamento", description: "Transferência bancária ou emissão de boleto", type: "systemic", status: "active", sortOrder: 2 }).returning().all();

  const [contasReceber] = db.insert(processes).values({ areaId: areaFinanceiro.id, name: "Contas a Receber", description: "Gestão de recebíveis de clientes", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [faturamento] = db.insert(processes).values({ areaId: areaFinanceiro.id, parentId: contasReceber.id, name: "Faturamento", description: "Emissão de faturas para clientes", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [cobranca] = db.insert(processes).values({ areaId: areaFinanceiro.id, parentId: contasReceber.id, name: "Cobrança", description: "Acompanhamento de inadimplência", type: "manual", status: "draft", sortOrder: 1 }).returning().all();

  // === ÁREA DE TI ===

  const [desenvolvimento] = db.insert(processes).values({ areaId: areaTI.id, name: "Desenvolvimento de Software", description: "Ciclo de desenvolvimento de sistemas internos", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [levantamento] = db.insert(processes).values({ areaId: areaTI.id, parentId: desenvolvimento.id, name: "Levantamento de Requisitos", description: "Análise de necessidades com stakeholders", type: "manual", status: "active", sortOrder: 0 }).returning().all();
  const [codificacao] = db.insert(processes).values({ areaId: areaTI.id, parentId: desenvolvimento.id, name: "Codificação", description: "Implementação do código-fonte", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [codeReview] = db.insert(processes).values({ areaId: areaTI.id, parentId: desenvolvimento.id, name: "Code Review", description: "Revisão de código por pares", type: "manual", status: "active", sortOrder: 2 }).returning().all();
  const [deploy] = db.insert(processes).values({ areaId: areaTI.id, parentId: desenvolvimento.id, name: "Deploy", description: "Implantação em ambiente de produção", type: "systemic", status: "active", sortOrder: 3 }).returning().all();

  const [suporte] = db.insert(processes).values({ areaId: areaTI.id, name: "Suporte Técnico", description: "Atendimento a chamados de TI", type: "systemic", status: "active", sortOrder: 1 }).returning().all();
  const [triagem2] = db.insert(processes).values({ areaId: areaTI.id, parentId: suporte.id, name: "Triagem de Chamados", description: "Classificação e priorização de tickets", type: "systemic", status: "active", sortOrder: 0 }).returning().all();
  const [resolucao] = db.insert(processes).values({ areaId: areaTI.id, parentId: suporte.id, name: "Resolução", description: "Investigação e correção do problema", type: "manual", status: "active", sortOrder: 1 }).returning().all();

  // === RELACIONAMENTOS ===

  // Recrutamento - Tools
  db.insert(processTools).values([
    { processId: recrutamento.id, toolId: trello.id },
    { processId: recrutamento.id, toolId: notion.id },
    { processId: recrutamento.id, toolId: gupy.id },
    { processId: divulgacao.id, toolId: gupy.id },
    { processId: triagem.id, toolId: gupy.id },
    { processId: entrevistas.id, toolId: slack.id },
  ]).run();

  // Recrutamento - People
  db.insert(processPeople).values([
    { processId: recrutamento.id, personId: ana.id, role: "owner" },
    { processId: recrutamento.id, personId: carlos.id, role: "executor" },
    { processId: triagem.id, personId: carlos.id, role: "executor" },
    { processId: entrevistas.id, personId: ana.id, role: "executor" },
    { processId: entrevistas.id, personId: carlos.id, role: "executor" },
  ]).run();

  // Recrutamento - Documents
  db.insert(processDocuments).values([
    { processId: recrutamento.id, documentId: docFluxoRec.id },
    { processId: entrevistas.id, documentId: docGuiaEntrevista.id },
  ]).run();

  // Avaliação - Tools, People, Documents
  db.insert(processTools).values([
    { processId: avaliacao.id, toolId: notion.id },
    { processId: avaliacao.id, toolId: excel.id },
    { processId: aplicacao.id, toolId: excel.id },
  ]).run();
  db.insert(processPeople).values([
    { processId: avaliacao.id, personId: ana.id, role: "owner" },
    { processId: feedbacks.id, personId: ana.id, role: "executor" },
  ]).run();
  db.insert(processDocuments).values([
    { processId: avaliacao.id, documentId: docModeloAvaliacao.id },
  ]).run();

  // Desligamento - Tools, People, Documents
  db.insert(processTools).values([
    { processId: desligamento.id, toolId: trello.id },
    { processId: rescisao.id, toolId: sap.id },
  ]).run();
  db.insert(processPeople).values([
    { processId: desligamento.id, personId: julia.id, role: "owner" },
    { processId: rescisao.id, personId: julia.id, role: "executor" },
  ]).run();
  db.insert(processDocuments).values([
    { processId: desligamento.id, documentId: docProcDesligamento.id },
  ]).run();

  // Financeiro
  db.insert(processTools).values([
    { processId: contasPagar.id, toolId: sap.id },
    { processId: contasReceber.id, toolId: sap.id },
    { processId: faturamento.id, toolId: sap.id },
    { processId: execPagamento.id, toolId: sap.id },
  ]).run();
  db.insert(processPeople).values([
    { processId: contasPagar.id, personId: maria.id, role: "owner" },
    { processId: contasReceber.id, personId: maria.id, role: "owner" },
  ]).run();
  db.insert(processDocuments).values([
    { processId: contasPagar.id, documentId: docPoliticaViagem.id },
  ]).run();

  // TI
  db.insert(processTools).values([
    { processId: desenvolvimento.id, toolId: github.id },
    { processId: desenvolvimento.id, toolId: jira.id },
    { processId: codificacao.id, toolId: github.id },
    { processId: codeReview.id, toolId: github.id },
    { processId: suporte.id, toolId: jira.id },
    { processId: triagem2.id, toolId: jira.id },
  ]).run();
  db.insert(processPeople).values([
    { processId: desenvolvimento.id, personId: pedro.id, role: "owner" },
    { processId: codificacao.id, personId: pedro.id, role: "executor" },
    { processId: codeReview.id, personId: pedro.id, role: "reviewer" },
  ]).run();

  console.log("Seed completed successfully!");
  console.log("  - 3 áreas");
  console.log("  - 8 ferramentas");
  console.log("  - 5 pessoas");
  console.log("  - 5 documentos");
  console.log("  - Processos e subprocessos em Pessoas, Financeiro e TI");
}

seed();
