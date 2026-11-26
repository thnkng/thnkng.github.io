/*
 * Autoavaliação de maturidade em IA — perguntas, pesos e níveis.
 * Edite livremente: o app.js lê tudo daqui.
 *
 * Como a pontuação funciona:
 * - Cada opção vale de 1 a 5 pontos (1 = Awareness ... 5 = Transformational).
 * - Cada pergunta tem um peso. A nota final é a média ponderada (de 1 a 5).
 * - A nota cai na faixa do nível cujo "ate" (inclusive) é o primeiro maior ou igual a ela.
 */
window.THINKNG_AUTOAVALIACAO = {
  perguntas: [
    {
      id: "estrategia-objetivos",
      dimensao: "Estratégia",
      peso: 1.2,
      texto: "Como a IA aparece na estratégia da empresa?",
      opcoes: [
        { texto: "Ainda não aparece. Falamos de IA, mas sem objetivo definido.", pontos: 1 },
        { texto: "Há interesse da liderança e algumas ideias soltas.", pontos: 2 },
        { texto: "Há objetivos de IA definidos para algumas áreas.", pontos: 3 },
        { texto: "A IA faz parte do planejamento das principais áreas.", pontos: 4 },
        { texto: "A IA orienta a estratégia e o modelo de negócio.", pontos: 5 },
      ],
    },
    {
      id: "estrategia-casos",
      dimensao: "Estratégia",
      peso: 1,
      texto: "Em que estágio estão os casos de uso de IA?",
      opcoes: [
        { texto: "Nenhum caso de uso iniciado.", pontos: 1 },
        { texto: "Pilotos e provas de conceito isolados.", pontos: 2 },
        { texto: "Pelo menos um caso em produção, com resultado medido.", pontos: 3 },
        { texto: "Vários casos em produção, priorizados por valor.", pontos: 4 },
        { texto: "Um portfólio de casos gerido de forma contínua.", pontos: 5 },
      ],
    },
    {
      id: "dados-acesso",
      dimensao: "Dados",
      peso: 1.2,
      texto: "Quão fácil é encontrar e acessar os dados de que um projeto de IA precisa?",
      opcoes: [
        { texto: "Os dados estão espalhados e ninguém sabe bem onde.", pontos: 1 },
        { texto: "Conseguimos acessar, mas com muito esforço manual.", pontos: 2 },
        { texto: "Os dados principais estão centralizados e documentados.", pontos: 3 },
        { texto: "Há catálogo, donos definidos e acesso controlado.", pontos: 4 },
        { texto: "Os dados são tratados como produto, prontos para IA.", pontos: 5 },
      ],
    },
    {
      id: "dados-qualidade",
      dimensao: "Dados",
      peso: 1,
      texto: "Como a empresa cuida da qualidade dos dados?",
      opcoes: [
        { texto: "Não há cuidado específico com qualidade.", pontos: 1 },
        { texto: "Corrigimos problemas quando aparecem.", pontos: 2 },
        { texto: "Há regras de qualidade nos dados mais importantes.", pontos: 3 },
        { texto: "A qualidade é monitorada e tem responsáveis.", pontos: 4 },
        { texto: "A qualidade é medida de ponta a ponta e melhora sempre.", pontos: 5 },
      ],
    },
    {
      id: "tecnologia-plataforma",
      dimensao: "Tecnologia",
      peso: 1,
      texto: "Que base de tecnologia existe para IA?",
      opcoes: [
        { texto: "Nenhuma. Cada pessoa usa ferramentas por conta própria.", pontos: 1 },
        { texto: "Ferramentas de IA liberadas, sem integração com os sistemas.", pontos: 2 },
        { texto: "Uma plataforma de IA integrada a alguns sistemas.", pontos: 3 },
        { texto: "Plataforma comum, com integrações e monitoramento.", pontos: 4 },
        { texto: "Plataforma madura, usada por vários times de forma autônoma.", pontos: 5 },
      ],
    },
    {
      id: "tecnologia-engenharia",
      dimensao: "Tecnologia",
      peso: 0.8,
      texto: "Como o time de tecnologia usa IA no desenvolvimento de software?",
      opcoes: [
        { texto: "Não usa.", pontos: 1 },
        { texto: "Algumas pessoas usam assistentes de código por conta própria.", pontos: 2 },
        { texto: "O uso é liberado e há boas práticas combinadas.", pontos: 3 },
        { texto: "Agentes fazem parte do processo, com revisão e métricas.", pontos: 4 },
        { texto: "O ciclo de desenvolvimento foi redesenhado com agentes de IA.", pontos: 5 },
      ],
    },
    {
      id: "pessoas-competencias",
      dimensao: "Pessoas",
      peso: 1,
      texto: "Que competências em IA o time tem hoje?",
      opcoes: [
        { texto: "Pouco conhecimento sobre IA.", pontos: 1 },
        { texto: "Algumas pessoas interessadas, aprendendo sozinhas.", pontos: 2 },
        { texto: "Um time dedicado a dados e IA.", pontos: 3 },
        { texto: "Capacitação nas áreas de negócio, além do time técnico.", pontos: 4 },
        { texto: "IA faz parte do dia a dia e da formação de todos.", pontos: 5 },
      ],
    },
    {
      id: "pessoas-patrocinio",
      dimensao: "Pessoas",
      peso: 1,
      texto: "Quem é dono da adoção de IA?",
      opcoes: [
        { texto: "Ninguém.", pontos: 1 },
        { texto: "Iniciativas individuais, sem patrocínio formal.", pontos: 2 },
        { texto: "Um patrocinador executivo e orçamento definido.", pontos: 3 },
        { texto: "Uma liderança de IA com mandato para várias áreas.", pontos: 4 },
        { texto: "A diretoria conduz a adoção como prioridade do negócio.", pontos: 5 },
      ],
    },
    {
      id: "governanca-politicas",
      dimensao: "Governança",
      peso: 1.2,
      texto: "Existem regras para o uso de IA?",
      opcoes: [
        { texto: "Não existem regras.", pontos: 1 },
        { texto: "Orientações informais, como evitar dados sensíveis.", pontos: 2 },
        { texto: "Uma política de uso de IA publicada.", pontos: 3 },
        { texto: "Política aplicada, com controle de acesso, custo e auditoria.", pontos: 4 },
        { texto: "Governança contínua, integrada a risco e compliance.", pontos: 5 },
      ],
    },
    {
      id: "governanca-resultados",
      dimensao: "Governança",
      peso: 1,
      texto: "Como a empresa mede o resultado da IA?",
      opcoes: [
        { texto: "Não mede.", pontos: 1 },
        { texto: "Mede de forma pontual, em alguns pilotos.", pontos: 2 },
        { texto: "Cada caso em produção tem métricas de valor.", pontos: 3 },
        { texto: "Os resultados são acompanhados em conjunto e orientam investimento.", pontos: 4 },
        { texto: "O valor da IA aparece nos indicadores do negócio.", pontos: 5 },
      ],
    },
  ],

  // Dimensões avaliadas. "recomendacao" aparece no resultado quando a dimensão é a mais fraca.
  dimensoes: {
    "Estratégia": {
      icone: "target",
      recomendacao: "Ligue a IA a metas do negócio e escolha de 2 a 3 casos de uso, cada um com dono e métrica.",
    },
    "Dados": {
      icone: "database",
      recomendacao: "Mapeie os dados que os casos prioritários precisam, defina donos e comece a cuidar da qualidade deles.",
    },
    "Tecnologia": {
      icone: "cpu",
      recomendacao: "Monte uma base comum para IA: acesso controlado a modelos, integração com os sistemas principais e monitoramento.",
    },
    "Pessoas": {
      icone: "users-round",
      recomendacao: "Nomeie um responsável pela adoção de IA e capacite as áreas de negócio, não só o time técnico.",
    },
    "Governança": {
      icone: "shield-check",
      recomendacao: "Publique uma política de uso de IA e acompanhe custo, risco e resultado de cada caso em produção.",
    },
  },

  // Os cinco níveis do AI Maturity Model do Gartner.
  niveis: [
    {
      numero: 1,
      nome: "Awareness",
      ate: 1.8,
      resumo: "A empresa fala de IA, mas ainda não tem iniciativas estruturadas.",
      proximoPasso: "O próximo passo é escolher os primeiros casos de uso e entender se os dados estão prontos para eles.",
    },
    {
      numero: 2,
      nome: "Active",
      ate: 2.6,
      resumo: "Há pilotos e experimentos, mas eles ainda não chegam à operação.",
      proximoPasso: "O próximo passo é levar um caso de uso à produção, com dono, métricas e regras de uso.",
    },
    {
      numero: 3,
      nome: "Operational",
      ate: 3.4,
      resumo: "A IA já está em produção em pelo menos um processo, com patrocínio e orçamento.",
      proximoPasso: "O próximo passo é criar uma base comum de dados, tecnologia e governança para escalar.",
    },
    {
      numero: 4,
      nome: "Systemic",
      ate: 4.2,
      resumo: "A IA é usada em vários processos e entra em todo projeto novo.",
      proximoPasso: "O próximo passo é usar a IA para mudar o modelo de negócio, não só os processos.",
    },
    {
      numero: 5,
      nome: "Transformational",
      ate: 5,
      resumo: "A IA faz parte do modelo de negócio e da forma como a empresa decide.",
      proximoPasso: "O desafio agora é manter a vantagem: governança contínua e evolução da plataforma.",
    },
  ],
};
