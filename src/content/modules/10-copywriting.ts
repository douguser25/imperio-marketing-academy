import type { CourseModule } from "../types";

export const copywriting: CourseModule = {
  id: "copywriting-na-pratica",
  number: 10,
  title: "Copywriting na Prática",
  tagline: "Escreva textos claros que ajudam o cliente a decidir.",
  description:
    "Aprenda a estruturar textos de venda honestos: entender o leitor, escrever títulos, organizar a mensagem, criar chamadas para ação e revisar antes de publicar.",
  icon: "pen",
  lessons: [
    {
      id: "entender-o-leitor",
      title: "Antes de escrever: entenda quem vai ler",
      minutes: 9,
      summary:
        "Todo bom texto começa por saber quem é o leitor, qual problema ele tem e o que ele precisa ouvir para decidir.",
      sections: [
        {
          heading: "O leitor vem primeiro",
          body: [
            "Copywriting é escrever para levar alguém a uma ação, como clicar, se inscrever ou comprar. Antes de pensar em frases bonitas, descubra quem é a pessoa, o que ela quer resolver e o que a impede de agir.",
            "Uma forma simples é responder: qual é a dor, qual é o desejo, quais dúvidas ela tem e quais palavras ela usa para falar do problema.",
          ],
        },
        {
          heading: "Onde encontrar essas respostas",
          body: [
            "Comentários em redes sociais, perguntas que clientes fazem no atendimento, avaliações de produtos parecidos e conversas reais são as melhores fontes. Anote as frases exatamente como as pessoas falam.",
          ],
        },
      ],
      steps: [
        "Escolha um produto ou serviço que você conhece bem.",
        "Liste 3 dores e 3 desejos do cliente ideal.",
        "Procure 5 comentários reais sobre o tema e copie as palavras usadas.",
        "Escreva em uma frase quem é o leitor e o que ele quer.",
      ],
      example: {
        title: "Exemplo prático: a linguagem do cliente",
        body: "Carla vende aulas de violão. Em comentários, viu frases como “tenho dedos duros” e “acho que sou velho demais”. Ela passou a escrever “Mesmo começando depois dos 40” em vez de “Metodologia exclusiva”, e as perguntas no direct aumentaram.",
      },
      keyPoints: [
        "Escreva para uma pessoa específica, não para todo mundo.",
        "Use as palavras que o próprio cliente usa.",
        "Dores, desejos e dúvidas guiam o texto.",
      ],
    },
    {
      id: "titulos-que-prendem",
      title: "Títulos e primeiras linhas que prendem a atenção",
      minutes: 8,
      summary:
        "O título decide se o resto do texto será lido. Ele deve ser claro, específico e prometer apenas o que você entrega.",
      sections: [
        {
          heading: "O papel do título",
          body: [
            "Na internet, a pessoa decide em poucos segundos se continua lendo. Um bom título deixa claro para quem é o texto e qual benefício ele oferece.",
            "Fórmulas úteis: “Como [resultado] sem [obstáculo]”, “[Número] erros que impedem [resultado]” e uma pergunta que o leitor faria a si mesmo.",
          ],
        },
        {
          heading: "Clareza antes de criatividade",
          body: [
            "Títulos misteriosos demais confundem. Evite exageros como “segredo milionário” ou “resultado garantido”: além de afastar leitores atentos, podem ser enganosos.",
            "A primeira linha do texto continua o título e confirma que a pessoa está no lugar certo.",
          ],
        },
      ],
      steps: [
        "Escreva 10 títulos diferentes para o mesmo conteúdo.",
        "Marque os que são claros e específicos.",
        "Corte qualquer promessa que você não possa cumprir.",
        "Escolha 2 para testar em publicações diferentes.",
      ],
      example: {
        title: "Exemplo prático: do vago ao específico",
        body: "Antes: “Mude sua vida com organização”. Depois: “Como organizar a semana em 15 minutos no domingo”. O segundo diz o que a pessoa vai aprender e quanto esforço exige.",
      },
      keyPoints: [
        "Título claro vence título apenas criativo.",
        "Seja específico: números, prazos e situações reais ajudam.",
        "Nunca prometa ganhos ou resultados garantidos.",
      ],
    },
    {
      id: "estrutura-de-texto",
      title: "Estruturas simples para organizar um texto de venda",
      minutes: 10,
      summary:
        "Modelos como AIDA e Problema–Solução ajudam a colocar as ideias na ordem em que o leitor precisa delas.",
      sections: [
        {
          heading: "AIDA",
          body: [
            "Atenção: um título ou frase inicial que conversa com o leitor. Interesse: mostre que você entende a situação dele. Desejo: apresente benefícios concretos e provas. Ação: diga claramente qual é o próximo passo.",
          ],
        },
        {
          heading: "Problema, solução e prova",
          body: [
            "Outra estrutura: descreva o problema, mostre a solução e apresente provas honestas, como demonstrações, avaliações reais ou detalhes de como funciona.",
            "Prefira frases curtas, parágrafos pequenos e listas. Quem lê no celular agradece.",
          ],
        },
      ],
      steps: [
        "Escolha uma estrutura: AIDA ou Problema–Solução–Prova.",
        "Escreva uma frase para cada etapa.",
        "Expanda cada frase em um parágrafo curto.",
        "Leia no celular e corte o que estiver sobrando.",
      ],
      example: {
        title: "Exemplo prático: AIDA em uma legenda",
        body: "Atenção: “Seu pão caseiro fica duro no dia seguinte?” Interesse: “Isso acontece com quase todo mundo que começa.” Desejo: “Neste guia mostro 3 ajustes simples na massa e no armazenamento.” Ação: “Comente PÃO que eu envio o guia gratuito.”",
      },
      keyPoints: [
        "Estruturas evitam textos bagunçados.",
        "Benefícios concretos convencem mais que adjetivos.",
        "Termine sempre indicando o próximo passo.",
      ],
    },
    {
      id: "chamada-para-acao",
      title: "Chamadas para ação claras e respeitosas",
      minutes: 7,
      summary:
        "A chamada para ação diz exatamente o que fazer em seguida. Ela deve ser simples, visível e sem pressão enganosa.",
      sections: [
        {
          heading: "Uma ação por vez",
          body: [
            "Pedir muitas coisas ao mesmo tempo confunde. Escolha uma ação principal: “Comente”, “Clique no link”, “Salve este post” ou “Mande uma mensagem”.",
            "Use verbos e explique o que a pessoa ganha: “Baixe o checklist gratuito” é melhor que “Clique aqui”.",
          ],
        },
        {
          heading: "Urgência só quando é verdade",
          body: [
            "Prazos e vagas limitadas só podem ser usados se forem reais. Contadores falsos e escassez inventada quebram a confiança e podem violar regras de proteção ao consumidor.",
          ],
        },
      ],
      steps: [
        "Defina a única ação que você quer do leitor.",
        "Escreva 3 versões da chamada com verbo + benefício.",
        "Coloque a chamada no fim e, em textos longos, também no meio.",
        "Confira se toda urgência citada é verdadeira.",
      ],
      example: {
        title: "Exemplo prático: chamada que funciona",
        body: "Em vez de “Saiba mais”, Rafael escreveu “Envie ORÇAMENTO no WhatsApp e receba os valores em até 1 hora”. A pessoa sabe o que fazer e o que esperar.",
      },
      keyPoints: [
        "Uma ação principal por texto.",
        "Verbo + benefício deixam a chamada clara.",
        "Urgência e escassez só quando forem reais.",
      ],
    },
    {
      id: "revisar-o-texto",
      title: "Revisão: deixe o texto claro, curto e verdadeiro",
      minutes: 8,
      summary:
        "Revisar é onde o texto melhora de verdade: cortar excessos, conferir informações e garantir que tudo é honesto.",
      sections: [
        {
          heading: "Checklist de revisão",
          body: [
            "Leia em voz alta. Corte palavras que não acrescentam. Troque termos técnicos por palavras simples. Verifique ortografia, preços, datas e links.",
            "Pergunte: cada afirmação pode ser comprovada? Existe algo que pode ser entendido como promessa de resultado garantido?",
          ],
        },
        {
          heading: "Peça uma segunda opinião",
          body: [
            "Mostre o texto a alguém do público. Se a pessoa não entender o que você oferece em 10 segundos, ajuste o início.",
          ],
        },
      ],
      steps: [
        "Leia o texto em voz alta.",
        "Corte 20% das palavras.",
        "Confira números, links e afirmações.",
        "Peça que uma pessoa explique o texto com as palavras dela.",
      ],
      example: {
        title: "Exemplo prático: menos é mais",
        body: "Um anúncio com 120 palavras virou um de 60 após a revisão. A mensagem ficou mais clara e as perguntas repetidas no atendimento diminuíram, porque as informações principais estavam no topo.",
      },
      keyPoints: [
        "Texto bom é texto revisado.",
        "Clareza e verdade vêm antes de estilo.",
        "Teste a compreensão com uma pessoa real.",
      ],
    },
  ],
  quiz: [
    {
      question: "Qual é o primeiro passo de um bom copywriting?",
      options: [
        "Escolher emojis",
        "Entender quem é o leitor",
        "Escrever o preço",
        "Copiar um concorrente",
      ],
      answer: 1,
      explanation: "Sem conhecer o leitor, o texto não conversa com ninguém.",
    },
    {
      question: "Qual título é mais adequado?",
      options: [
        "Fique rico rápido",
        "Como organizar a semana em 15 minutos",
        "O segredo que ninguém conta",
        "Resultado 100% garantido",
      ],
      answer: 1,
      explanation: "É claro, específico e não faz promessas enganosas.",
    },
    {
      question: "O que significa o A final de AIDA?",
      options: ["Análise", "Ação", "Anúncio", "Atenção"],
      answer: 1,
      explanation: "A estrutura termina indicando a ação desejada.",
    },
    {
      question: "Quando usar urgência em uma chamada?",
      options: [
        "Sempre",
        "Somente quando o prazo ou limite for real",
        "Nunca citar prazo",
        "Quando as vendas caírem",
      ],
      answer: 1,
      explanation: "Urgência falsa engana o cliente e destrói a confiança.",
    },
    {
      question: "O que fazer na revisão?",
      options: [
        "Aumentar o texto",
        "Conferir afirmações e cortar excessos",
        "Adicionar termos técnicos",
        "Remover a chamada para ação",
      ],
      answer: 1,
      explanation: "Revisar deixa o texto mais claro e honesto.",
    },
  ],
};
