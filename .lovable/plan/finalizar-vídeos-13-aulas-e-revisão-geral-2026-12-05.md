# Finalizar vídeos, 13 aulas e revisão geral

## Diagnóstico
- A biblioteca Vídeo Aula, o painel exclusivo do proprietário, capas, YouTube/Vimeo e publicação já existem.
- A IMPERIA AI, os créditos diários, o histórico, o login e o progresso das aulas continuam preservados.
- Faltam TikTok, upload de MP4/WebM pelo proprietário, progresso individual dos vídeos e retomada quando o player permite.
- As 13 aulas novas ainda não foram adicionadas. Os temas serão escolhidos sem repetir o conteúdo atual.

## Implementação

### 1. Vídeos e armazenamento
- Ampliar a validação e o banco de forma aditiva para YouTube, Vimeo, TikTok e arquivos enviados, preservando todas as aulas e URLs.
- Criar o armazenamento privado `video-lessons`, com MP4/WebM de até 500 MB, acesso de escrita somente ao proprietário e leitura apenas de aulas publicadas e autorizadas.
- Adicionar upload pelo formulário existente, compatível com a seleção de arquivos do Safari no iPhone, validação de tipo/tamanho e mensagens claras de erro.
- Manter o botão + e todas as operações administrativas existentes.

### 2. Reprodução e continuação
- Criar um player único para links incorporados e arquivos privados, com capa, tela cheia e reprodução responsiva.
- Salvar por aluno a posição, duração e conclusão dos vídeos, sem criar outro sistema de XP.
- Retomar arquivos enviados e players que oferecem controle de posição; TikTok abrirá no player oficial sem prometer retomada.
- Impedir que um aluno leia ou altere o progresso de outro.

### 3. Treze aulas novas
- Criar um módulo prático com 13 aulas inéditas, explicações completas, perguntas de reflexão e revisão, exemplos e exercícios.
- Integrar o módulo à navegação por categorias, busca, sequência das aulas, questionários, progresso e XP já existentes.
- Manter inalteradas as aulas atuais e o conteúdo publicado pelo proprietário.

### 4. Revisão e verificação
- Adicionar testes das regras de URL, upload, progresso e quantidade/integração das 13 aulas.
- Testar com contas reais: upload, publicação, reprodução, retomada após recarregar, separação entre alunos e bloqueio de usuários comuns.
- Revisar navegação, páginas principais, configurações e responsividade; corrigir somente erros reproduzidos.
- Conferir o registro de compilação e os testes antes de concluir, informando qualquer fluxo externo que não puder ser verificado.

## Detalhes técnicos
- Mudanças de banco serão aditivas, com RLS e permissões explícitas.
- O progresso dos vídeos terá tabela própria, vinculada ao aluno e à videoaula.
- A leitura pública continuará usando as funções de servidor existentes; dados individuais exigirão sessão autenticada.
- Não haverá alterações no fluxo de login nem substituição do design atual.
