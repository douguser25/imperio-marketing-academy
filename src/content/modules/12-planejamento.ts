import type { CourseModule } from "../types";

export const planejamentoFinanceiro: CourseModule = {
  id: "planejamento-e-financas",
  number: 12,
  title: "Planejamento e Finanças do Negócio Digital",
  tagline: "Organize metas, preços e números para crescer com segurança.",
  description:
    "Aprenda a definir metas realistas, calcular preços, controlar entradas e saídas e montar uma rotina semanal para seu projeto digital.",
  icon: "chart",
  lessons: [
    {
      id: "metas-realistas",
      title: "Metas realistas e mensuráveis",
      minutes: 8,
      summary:
        "Metas claras transformam vontade em plano. Elas precisam ser específicas, possíveis e ter prazo.",
      sections: [
        {
          heading: "Metas SMART",
          body: [
            "Uma meta SMART é específica, mensurável, alcançável, relevante e com prazo. “Crescer no Instagram” é vago; “Publicar 3 vezes por semana durante 8 semanas” é claro e depende de você.",
          ],
        },
        {
          heading: "Metas de esforço e de resultado",
          body: [
            "Resultados como vendas dependem de fatores externos. Metas de esforço, como publicar, responder e estudar, estão sob seu controle. Combine as duas e nunca conte com ganhos garantidos.",
          ],
        },
      ],
      steps: [
        "Escreva um objetivo para os próximos 3 meses.",
        "Transforme-o em uma meta SMART.",
        "Divida em ações semanais.",
        "Revise o andamento todo domingo.",
      ],
      example: {
        title: "Exemplo prático: meta bem definida",
        body: "Paulo trocou “ter muitos clientes” por “conversar com 10 possíveis clientes por semana durante um mês”. Saber o que fazer cada dia o ajudou a manter a constância.",
      },
      keyPoints: [
        "Meta boa é específica e tem prazo.",
        "Foque no que você controla.",
        "Revise as metas com frequência.",
      ],
    },
    {
      id: "calcular-precos",
      title: "Como calcular o preço de um produto ou serviço",
      minutes: 10,
      summary:
        "Um preço saudável cobre custos, remunera seu tempo e deixa margem para o negócio continuar.",
      sections: [
        {
          heading: "Componentes do preço",
          body: [
            "Some custos diretos (materiais, taxas da plataforma, frete), custos fixos proporcionais (internet, ferramentas, assinaturas) e o valor do seu tempo. Depois acrescente uma margem de lucro.",
          ],
        },
        {
          heading: "Compare com o mercado",
          body: [
            "Pesquise preços de soluções parecidas, mas não copie. Se seu preço ficou muito abaixo, talvez você esteja esquecendo algum custo. Se ficou acima, deixe claro o que torna sua oferta diferente.",
          ],
        },
      ],
      steps: [
        "Liste todos os custos de uma unidade vendida.",
        "Calcule quanto vale uma hora do seu trabalho.",
        "Some custos e tempo e acrescente a margem.",
        "Compare com 3 referências do mercado.",
      ],
      example: {
        title: "Exemplo prático: preço de um serviço",
        body: "Uma arte para redes sociais leva 2 horas. Ferramentas custam R$ 4 por arte e Júlia definiu R$ 30 por hora. Custo: R$ 64. Com margem de 25%, o preço fica R$ 80.",
      },
      keyPoints: [
        "Inclua todos os custos, até os pequenos.",
        "Seu tempo tem valor e entra no preço.",
        "Margem garante a continuidade do negócio.",
      ],
    },
    {
      id: "controle-financeiro",
      title: "Controle de entradas e saídas",
      minutes: 9,
      summary:
        "Anotar tudo o que entra e sai mostra se o negócio realmente dá lucro e onde é possível melhorar.",
      sections: [
        {
          heading: "Separe as contas",
          body: [
            "Misturar dinheiro pessoal com o do negócio impede saber se há lucro. Se possível, use uma conta separada e uma planilha simples com data, descrição, categoria e valor.",
          ],
        },
        {
          heading: "Leia os números",
          body: [
            "Ao fim do mês, compare entradas e saídas. Veja quais gastos trouxeram resultado e quais podem ser cortados. Reserve parte das entradas para imprevistos e impostos.",
          ],
        },
      ],
      steps: [
        "Crie uma planilha com data, descrição, categoria e valor.",
        "Registre cada entrada e saída no mesmo dia.",
        "Some tudo no fim do mês.",
        "Defina um gasto para cortar ou ajustar.",
      ],
      example: {
        title: "Exemplo prático: o gasto escondido",
        body: "Ao organizar a planilha, Diego percebeu que pagava 3 ferramentas parecidas. Cancelou duas e economizou R$ 90 por mês.",
      },
      keyPoints: [
        "Separe finanças pessoais e do negócio.",
        "Registre tudo, sem exceção.",
        "Analise os números todo mês.",
      ],
    },
    {
      id: "rotina-semanal",
      title: "Rotina semanal de um negócio digital",
      minutes: 8,
      summary:
        "Uma rotina simples com blocos de tempo garante constância mesmo para quem tem pouco tempo livre.",
      sections: [
        {
          heading: "Blocos de tarefas",
          body: [
            "Divida a semana em blocos: planejar, criar conteúdo, atender clientes, estudar e analisar resultados. Agrupar tarefas parecidas evita perda de foco.",
          ],
        },
        {
          heading: "Revisão semanal",
          body: [
            "Separe 30 minutos por semana para revisar o que funcionou, o que não funcionou e o que mudar. Ajustes pequenos e constantes geram aprendizado.",
          ],
        },
      ],
      steps: [
        "Liste as tarefas que se repetem toda semana.",
        "Agrupe em blocos e coloque na agenda.",
        "Reserve 30 minutos para revisão semanal.",
        "Ajuste a rotina após 2 semanas.",
      ],
      example: {
        title: "Exemplo prático: pouco tempo, bem usado",
        body: "Ana trabalha durante o dia. Ela grava conteúdos aos sábados, responde mensagens no almoço e revisa números no domingo à noite. Com 6 horas por semana, mantém o projeto ativo.",
      },
      keyPoints: [
        "Rotina vence motivação.",
        "Agrupe tarefas parecidas.",
        "Revise e ajuste toda semana.",
      ],
    },
  ],
  quiz: [
    {
      question: "Qual é uma meta SMART?",
      options: [
        "Ficar famoso",
        "Publicar 3 vezes por semana por 8 semanas",
        "Ganhar muito dinheiro",
        "Crescer rápido",
      ],
      answer: 1,
      explanation: "É específica, mensurável e tem prazo.",
    },
    {
      question: "O que deve entrar no preço?",
      options: [
        "Só o material",
        "Custos, tempo e margem",
        "Apenas o preço do concorrente",
        "Nada além do lucro",
      ],
      answer: 1,
      explanation: "Um preço completo cobre tudo e deixa margem.",
    },
    {
      question: "Por que separar contas pessoais e do negócio?",
      options: [
        "Para pagar mais taxas",
        "Para saber se o negócio dá lucro",
        "Não faz diferença",
        "Para esconder gastos",
      ],
      answer: 1,
      explanation: "Sem separação, não dá para ler os números.",
    },
    {
      question: "Para que serve a revisão semanal?",
      options: [
        "Para desistir",
        "Para ajustar o que não funcionou",
        "Para aumentar tarefas",
        "Para trocar de nicho toda semana",
      ],
      answer: 1,
      explanation: "Ajustes constantes geram aprendizado.",
    },
  ],
};
