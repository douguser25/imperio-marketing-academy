import type { CourseModule } from "../types";

export const relacionamento: CourseModule = {
  id: "relacionamento-com-clientes",
  number: 11,
  title: "E-mail, WhatsApp e Relacionamento",
  tagline: "Converse com clientes de forma organizada, útil e respeitosa.",
  description:
    "Aprenda a usar e-mail e WhatsApp para se relacionar com clientes com permissão, organizar o atendimento e fidelizar quem já confia em você.",
  icon: "share",
  lessons: [
    {
      id: "lista-de-contatos",
      title: "Lista de contatos com permissão",
      minutes: 9,
      summary:
        "Uma lista de pessoas que aceitaram receber suas mensagens é um dos ativos mais valiosos de um negócio digital.",
      sections: [
        {
          heading: "Por que ter uma lista",
          body: [
            "Nas redes sociais, o alcance depende do algoritmo. Com e-mail ou uma lista de transmissão, você fala diretamente com quem pediu para receber seus conteúdos.",
          ],
        },
        {
          heading: "Permissão e privacidade",
          body: [
            "Só adicione quem autorizou. Nunca compre listas nem adicione números sem consentimento. A Lei Geral de Proteção de Dados (LGPD) exige transparência sobre como os dados são usados e uma forma fácil de sair da lista.",
            "Ofereça algo útil em troca do contato, como um guia gratuito ou um checklist.",
          ],
        },
      ],
      steps: [
        "Escolha um material gratuito e útil para oferecer.",
        "Crie um formulário simples pedindo nome e e-mail.",
        "Explique o que a pessoa vai receber e com que frequência.",
        "Inclua sempre uma opção de cancelar a inscrição.",
      ],
      example: {
        title: "Exemplo prático: guia em troca do contato",
        body: "Marina, nutricionista, oferece um “Cardápio de marmitas da semana” para quem se inscreve. Em três meses, reuniu 400 contatos interessados que recebem dicas semanais.",
      },
      keyPoints: [
        "Lista própria não depende do algoritmo.",
        "Só envie mensagens para quem autorizou.",
        "Respeite a LGPD e facilite o descadastro.",
      ],
    },
    {
      id: "email-marketing",
      title: "E-mail marketing que as pessoas abrem",
      minutes: 10,
      summary:
        "E-mails úteis, com assunto claro e frequência combinada, constroem confiança ao longo do tempo.",
      sections: [
        {
          heading: "Assunto e conteúdo",
          body: [
            "O assunto é o título do e-mail: seja claro e honesto. No corpo, traga um assunto por e-mail, com uma ideia útil e uma única chamada para ação.",
            "Alterne conteúdos educativos com ofertas. Se todo e-mail for venda, as pessoas param de abrir.",
          ],
        },
        {
          heading: "Sequência de boas-vindas",
          body: [
            "Quando alguém se inscreve, envie uma sequência curta: entregue o material prometido, apresente-se e compartilhe seus melhores conteúdos antes de oferecer algo.",
          ],
        },
      ],
      steps: [
        "Escreva um e-mail de boas-vindas entregando o material prometido.",
        "Planeje mais 2 e-mails educativos.",
        "Defina uma frequência fixa, como 1 vez por semana.",
        "Acompanhe taxa de abertura e de cliques.",
      ],
      example: {
        title: "Exemplo prático: sequência de 3 e-mails",
        body: "Dia 1: entrega do guia. Dia 3: história de como começou e o erro mais comum do público. Dia 6: uma dica prática e o convite para conhecer o serviço.",
      },
      keyPoints: [
        "Um tema e uma ação por e-mail.",
        "Mais conteúdo útil do que ofertas.",
        "A frequência combinada deve ser respeitada.",
      ],
    },
    {
      id: "whatsapp-profissional",
      title: "WhatsApp profissional sem ser invasivo",
      minutes: 9,
      summary:
        "O WhatsApp aproxima o cliente, mas exige organização, respostas rápidas e respeito ao espaço da pessoa.",
      sections: [
        {
          heading: "Organize o atendimento",
          body: [
            "Use um perfil comercial com descrição, horário de atendimento e catálogo. Crie respostas rápidas para perguntas frequentes e etiquetas para separar novos contatos, pedidos e pós-venda.",
          ],
        },
        {
          heading: "Limites e boas práticas",
          body: [
            "Não envie mensagens em massa para quem não pediu e não insista quando a pessoa não responde. Informe seu horário de atendimento e cumpra os prazos de resposta que prometer.",
          ],
        },
      ],
      steps: [
        "Configure perfil comercial com horário e descrição.",
        "Crie 5 respostas rápidas para perguntas frequentes.",
        "Defina etiquetas para organizar as conversas.",
        "Estabeleça um prazo máximo de resposta.",
      ],
      example: {
        title: "Exemplo prático: resposta rápida",
        body: "Lucas criou a resposta “Olá! Obrigado pelo contato. Atendemos de segunda a sábado, das 9h às 18h. Para orçamento, envie a foto do item e o bairro.” O tempo de atendimento caiu pela metade.",
      },
      keyPoints: [
        "Organização evita perder clientes.",
        "Mensagens só para quem pediu.",
        "Cumpra o prazo de resposta prometido.",
      ],
    },
    {
      id: "fidelizar-clientes",
      title: "Pós-venda e fidelização",
      minutes: 8,
      summary:
        "Conquistar um cliente novo custa mais do que manter quem já comprou. O pós-venda transforma clientes em fãs.",
      sections: [
        {
          heading: "O que fazer depois da venda",
          body: [
            "Confirme o pedido, explique os próximos passos e pergunte se a pessoa recebeu ou conseguiu usar o produto. Resolva problemas com rapidez e educação.",
          ],
        },
        {
          heading: "Peça opinião e indicação",
          body: [
            "Uma pesquisa curta mostra o que melhorar. Clientes satisfeitos podem deixar avaliações reais ou indicar amigos. Nunca invente depoimentos.",
          ],
        },
      ],
      steps: [
        "Crie uma mensagem de confirmação da compra.",
        "Defina um contato de acompanhamento alguns dias depois.",
        "Faça 2 perguntas: o que gostou e o que pode melhorar.",
        "Peça uma avaliação apenas a quem ficou satisfeito.",
      ],
      example: {
        title: "Exemplo prático: contato de acompanhamento",
        body: "Uma loja de plantas envia, uma semana depois, uma dica de rega para a planta comprada. Muitos clientes respondem agradecendo e voltam para comprar vasos.",
      },
      keyPoints: [
        "Pós-venda gera confiança e novas compras.",
        "Ouvir o cliente mostra o que melhorar.",
        "Depoimentos devem ser sempre reais.",
      ],
    },
  ],
  quiz: [
    {
      question: "Quem pode entrar na sua lista de contatos?",
      options: [
        "Qualquer número encontrado",
        "Quem autorizou receber mensagens",
        "Listas compradas",
        "Contatos de concorrentes",
      ],
      answer: 1,
      explanation: "A permissão é obrigatória e respeita a LGPD.",
    },
    {
      question: "Um bom e-mail deve ter:",
      options: [
        "Vários assuntos e links",
        "Um tema e uma chamada para ação",
        "Só ofertas",
        "Assunto enganoso",
      ],
      answer: 1,
      explanation: "Foco deixa o e-mail claro e útil.",
    },
    {
      question: "Qual é uma boa prática no WhatsApp?",
      options: [
        "Mensagens em massa",
        "Informar horário e usar respostas rápidas",
        "Insistir até responder",
        "Ligar sem avisar",
      ],
      answer: 1,
      explanation: "Organização e respeito melhoram o atendimento.",
    },
    {
      question: "Para que serve o pós-venda?",
      options: [
        "Encerrar o contato",
        "Garantir satisfação e fidelizar",
        "Pedir depoimentos falsos",
        "Aumentar preços",
      ],
      answer: 1,
      explanation: "Cliente satisfeito volta e indica.",
    },
  ],
};
