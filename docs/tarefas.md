# Tarefas do Projeto

## Legenda

- [ ] Não iniciado
- [x] Concluído

---

# Fase 1 — Estrutura inicial

- [x] Criar projeto Angular.
- [x] Configurar Angular Router.
- [x] Configurar SCSS.
- [x] Habilitar TypeScript strict.
- [x] Criar AGENTS.md.
- [x] Criar documentação inicial.
- [x] Criar script de validação.

---

# Fase 2 — Página inicial

- [x] Criar header.
- [x] Criar identidade visual inicial.
- [x] Criar seção principal (hero).
- [x] Criar seção de livros em destaque.
- [x] Criar card reutilizável de e-book.
- [x] Criar footer.
- [x] Implementar responsividade.
- [x] Criar testes necessários.

Critério de conclusão:

- Página funcionando em desktop e mobile.
- Build sem erros.
- Testes passando.
- Sem erros no console do navegador.

Estado da implementação (24/09/2026):

- Header, identidade visual, hero, card reutilizável, footer e regras responsivas já existiam e foram reaproveitados.
- Adicionada seção de três livros em destaque usando o serviço e os cards existentes, independente dos filtros da biblioteca.
- Header ajustado para permitir quebra da navegação em telas estreitas.
- Testes complementados para destaques, links internos e renderização/atualização dos cards.
- Validação executada com `./scripts/validate.sh`: `npm run build` sem erros e `npm test -- --watch=false` com 10 testes aprovados em 4 arquivos.
- Validação manual concluída pelo usuário no navegador: interface testada em desktop e modo responsivo mobile; após limpar o console e recarregar a aplicação, não ocorreram erros relacionados à aplicação.
- Fase 2 concluída: critérios de conclusão atendidos, sem pendências nesta fase.

---

# Fase 3 — Catálogo

- [x] Criar página de catálogo.
- [x] Criar modelo Ebook.
- [x] Criar EbookService.
- [x] Criar dados simulados.
- [x] Exibir livros em grid.
- [x] Implementar pesquisa.
- [x] Implementar filtro por categoria.
- [x] Implementar estado sem resultados.
- [x] Testar responsividade.

Estado após correção das pendências de implementação (24/09/2026):

Fase 3 concluída. As pendências de implementação foram corrigidas, a validação automatizada passou e a validação manual foi concluída e aprovada pelo usuário.

| Tarefa | Evidência e resultado |
| --- | --- |
| Página de catálogo | Implementada em `src/app/features/catalogo/` como componente standalone, carregado por `loadComponent` na rota `/catalogo` em `app.routes.ts`. A seção e os testes de interação foram transferidos da Home. Links do hero e do header usam Angular Router; testes validam acesso direto, título da página e navegação Home → Catálogo → Home. |
| Modelo Ebook | O modelo existente `Book`, em `core/models/book.ts`, foi completado com `readonly publicationYear: number`, correspondente ao ano de publicação exigido pela arquitetura. Os seis mocks e a fixture de `book-card.spec.ts` foram atualizados e compilam com tipagem estrita. O nome `Book` foi mantido. |
| EbookService | Reaproveitado `BookService`, em `core/services/book.service.ts`, sem renomeação ou duplicação. Centraliza os dados e a filtragem e é injetado pela Home e pelo catálogo. Seus cinco testes continuam aprovados. |
| Dados simulados | Seis livros fictícios e três categorias em `core/data/books.mock.ts`, agora com anos de publicação. Capas locais mantidas. A disponibilização de PDFs permanece reservada às fases posteriores. |
| Grid | Transferido para `features/catalogo/catalogo.html` e `catalogo.scss`, reutilizando `BookCard`. Mantidos título, autor, categoria, sinopse, capa com texto alternativo e lazy loading, e estilos para três, duas ou uma coluna. Testes validam os seis cards; o layout foi aprovado pelo usuário no navegador. |
| Pesquisa | Reutiliza `SearchInput` e `BookService`: busca por título/autor ignorando acentos, caixa e espaços externos. Testes do serviço e de integração no catálogo aprovados. |
| Filtro por categoria | Reutiliza `CategoryFilter` e o serviço, com opção Todas e combinação com pesquisa. Teste de integração valida resultados e `aria-pressed` na nova página. |
| Estado sem resultados | Transferido para o catálogo com mensagem, contador acessível e limpeza de pesquisa/filtros. Teste confirma estado vazio e recuperação dos seis livros. |
| Responsividade | Validação manual concluída pelo usuário em desktop, tablet e mobile: layout responsivo, sem rolagem horizontal indevida. |

O footer existente foi extraído para `shared/components/footer/` e renderizado uma única vez por `App`, para atender às duas páginas sem duplicar seu template. A Home mantém hero e destaques.

Validação automatizada após as correções:

- `./scripts/validate.sh`: aprovado.
- `npm run build`: sem erros; duas rotas pré-renderizadas (`/` e `/catalogo`), com bundles lazy das páginas.
- `npm test -- --watch=false`: 11 testes aprovados em 5 arquivos.
- Testes de navegação cobrem links do hero/header, retorno à Home, título do catálogo, footer compartilhado e alvos de acesso ao conteúdo.
- `git diff --check`: aprovado.

Limitação reservada às fases posteriores:

- `pdfUrl` continua `null` nos mocks. Leitor, arquivos PDF e funcionalidades de leitura/download não fazem parte destas correções.

Validação manual concluída pelo usuário:

- Responsividade aprovada em desktop, tablet e mobile, sem rolagem horizontal indevida.
- Pesquisa, filtros e navegação funcionaram corretamente.
- Acesso direto e recarga em `/catalogo` aprovados, sem erros relacionados à aplicação no console.

A revisão geral de acessibilidade (incluindo teclado e foco) permanece prevista na Fase 6; não foi declarada concluída por este registro.

---

# Fase 4 — Detalhes do livro

- [x] Criar rota /livro/:id.
- [x] Exibir capa.
- [x] Exibir título.
- [x] Exibir autor.
- [x] Exibir categoria.
- [x] Exibir sinopse.
- [x] Criar botão "Ler".
- [x] Criar botão "Baixar PDF".
- [x] Tratar livro inexistente.

Implementação e revisão por item (24/09/2026):

Fase 4 concluída e aprovada pelo usuário. Os itens de implementação foram validados pelos testes abaixo; o usuário confirmou a responsividade e a ausência de erros no DevTools.

| Item | Implementação e evidência |
| --- | --- |
| Rota `/livro/:id` | Componente standalone em `src/app/features/livro/`, carregado por `loadComponent` em `app.routes.ts`. `app.routes.server.ts` usa os IDs do `BookService` para pré-renderizar os seis livros, com fallback de renderização no servidor para outros IDs. Testes cobrem acesso direto e navegação pelos títulos dos cards do catálogo e dos destaques. |
| Capa | `livro.html` usa `coverUrl` do `Book`, com dimensões e texto alternativo. Teste verifica caminho e descrição. |
| Título | Exibido no `h1` a partir de `Book.title`; testes verificam acesso direto e atualização ao trocar o ID na mesma instância da página. |
| Autor | Exibido a partir de `Book.author`; testado para livros diferentes. |
| Categoria | Nome obtido das categorias do `BookService` por `categoryId`; testes verificam atualização entre Poesia e Literatura. |
| Sinopse | Exibida a partir de `Book.synopsis`, sob seção identificada; conteúdo verificado por teste. |
| Botão "Ler" | Criado desabilitado, com explicação de indisponibilidade associada por `aria-describedby`, conforme plano aprovado. Teste verifica rótulo, estado e explicação. A ação de leitura será implementada na Fase 5. |
| Botão "Baixar PDF" | Criado desabilitado e associado à mesma explicação, conforme plano aprovado. Teste verifica rótulo e estado. O download será implementado na Fase 5. |
| Livro inexistente | `BookService.getBookById` retorna `undefined` para ID desconhecido; página mostra "Livro não encontrado", sem dados ou ações do livro anterior, e oferece retorno ao catálogo. Testes cobrem acesso direto, mudança de ID válido para inválido e recuperação para ID válido. |

Reaproveitamento e escopo:

- Mantidos o modelo `Book`, os mocks e o `BookService`; acrescentada apenas a consulta por ID ao serviço.
- Cards existentes receberam link no título, usado pela Home e pelo catálogo. Header e footer compartilhados continuam atendendo à nova página.
- Ano de publicação também exibido a partir do campo existente.
- Nenhum leitor, arquivo PDF, download ou funcionalidade das fases posteriores foi implementado. Os dois botões estão concluídos como interface desabilitada, não como operações funcionais de leitura/download.

Validação automatizada:

- `./scripts/validate.sh`: aprovado.
- `npm run build`: sem erros, com oito rotas pré-renderizadas (`/`, `/catalogo` e os seis livros).
- `npm test -- --watch=false`: 16 testes aprovados em 6 arquivos.
- `git diff --check`: aprovado.

Validação manual e aprovação do usuário:

- Responsividade aprovada e ausência de erros no DevTools confirmada pelo usuário.
- Encerramento da Fase 4 autorizado pelo usuário.
- Acesso direto e IDs inexistentes têm cobertura automatizada conforme registrado acima. Não foi registrada confirmação manual específica de recarga desses endereços ou de teclado/foco; a revisão geral de acessibilidade permanece na Fase 6.
- Leitura e download permanecem reservados à Fase 5; os botões continuam desabilitados conforme o escopo aprovado.

---

# Fase 5 — Leitor

- [x] Criar página de leitura.
- [x] Implementar visualização do PDF.
- [x] Implementar download.
- [x] Criar navegação de retorno.
- [ ] Testar em desktop.
- [ ] Testar em smartphone.

Implementação e auditoria por item (24/09/2026):

Fase 5 encerrada por aceite do usuário. As funcionalidades foram implementadas e validadas automaticamente. O aceite de encerramento não incluiu confirmação específica da execução dos testes manuais em desktop e smartphone; esses itens permanecem desmarcados para preservar o registro das verificações efetivamente comprovadas.

| Item | Implementação e evidência |
| --- | --- |
| Página de leitura | Componente standalone em `src/app/features/leitor/`, com lazy loading em `/ler/:id`. Reutiliza `Book`, `BookService.getBookById`, header e footer. Testes cobrem acesso direto, troca de ID, ID inexistente e livro sem PDF. A pré-renderização inclui os seis leitores, com fallback SSR para outros IDs. |
| Visualização do PDF | `leitor.html` incorpora o arquivo local em iframe com título acessível. `BookService.getPdfUrl` aceita apenas caminhos `/ebooks/nome.pdf`, usados pelo leitor antes de autorizar a URL de recurso no Angular. Links para abrir em nova aba ou baixar permanecem visíveis caso o navegador não exiba o PDF incorporado. Testes verificam URL do iframe, título, atualização ao trocar de livro e ausência de iframe em estados inválidos. A renderização visual das páginas ainda exige navegador. |
| Download | Links com `href` local e atributo `download` estão disponíveis nos detalhes e no leitor. Testes verificam destino e nome do arquivo. Os seis arquivos foram servidos por HTTP com `application/pdf`, bytes idênticos aos originais e suporte a requisição parcial. O comportamento de salvar/abrir no dispositivo permanece para inspeção manual. |
| Navegação de retorno | Leitor oferece retorno aos detalhes do livro e ao catálogo; ID inválido oferece retorno ao catálogo. Testes de integração exercitam Detalhes → Leitor → Detalhes, Leitor → Catálogo e retorno do estado inválido. |
| Testar em desktop | Pendente: não foi executada inspeção manual do leitor em navegador desktop. Testes de DOM/HTTP não substituem o visualizador nativo de PDF. |
| Testar em smartphone | Pendente: conferir em navegador de smartphone, incluindo alternativa de abrir o PDF em nova aba quando a incorporação não for suportada. |

Arquivos e escopo:

- Adicionados seis PDFs locais de teste em `public/ebooks/`, um por livro, com duas páginas cada, conteúdo original demonstrativo e indicação de obra/autoria fictícias.
- `core/data/books.mock.ts` aponta os respectivos `pdfUrl` para esses arquivos. `Book` e `BookService` mantêm seus nomes; `pdfUrl` continua aceitando `null` para representar indisponibilidade.
- Os links "Ler" e "Baixar PDF" dos detalhes agora estão ativos para arquivos locais válidos. Para livro sem PDF válido, permanecem desabilitados com explicação.
- Os registros das Fases 3 e 4 sobre PDFs nulos e botões desabilitados descrevem o estado anterior; esta fase habilitou essas ações.
- Nenhuma implementação de backend, armazenamento em nuvem ou área administrativa foi adicionada.

Validação automatizada:

- `./scripts/validate.sh`: aprovado.
- `npm run build`: sem erros, 14 rotas pré-renderizadas e bundle lazy do leitor.
- `npm test -- --watch=false`: 24 testes aprovados em 7 arquivos.
- Conferência estrutural dos seis PDFs: cabeçalho/final, referências de objetos, offsets e tamanhos dos streams consistentes; cada arquivo contém duas páginas.
- Servidor local do build: seis PDFs com HTTP 200 e `application/pdf`, bytes conferidos com os originais; requisição parcial com HTTP 206. Acesso direto a `/ler/versos-do-amanhecer` e `/ler/inexistente` retornou o conteúdo esperado, sem iframe para ID inexistente.
- O primeiro teste HTTP de rotas recebeu 400 por restrição de host do SSR. A repetição passou com `NG_ALLOWED_HOSTS=127.0.0.1` apenas no processo temporário de teste; nenhuma configuração de produção foi alterada.
- `git diff --check`: aprovado.

Inspeção manual no navegador — sem confirmação registrada:

- Desktop e smartphone: conferir layout sem rolagem horizontal indevida, visualização das duas páginas, rolagem/zoom do PDF e alternativa "Abrir PDF em nova aba".
- Baixar o PDF tanto pelos detalhes quanto pelo leitor e abrir o arquivo salvo, conferindo conteúdo e nome.
- Conferir acesso direto/recarga de `/ler/versos-do-amanhecer` e `/ler/inexistente`, navegação de retorno, teclado/foco e console/Network.
- O usuário autorizou o encerramento da Fase 5. As verificações acima não foram declaradas executadas; o aceite não foi convertido em evidência de teste manual.

---

# Fase 6 — Qualidade

- [x] Revisar acessibilidade.
- [x] Revisar responsividade.
- [x] Revisar carregamento das imagens.
- [ ] Otimizar assets.
- [x] Executar testes.
- [x] Executar build de produção.

Validação:

./scripts/validate.sh

## Etapa 6.1 — Acessibilidade e navegação (18/12/2026)

Implementação na branch `feat/qualidade`

- A01 — Os links do cabeçalho e do rodapé preservam o caminho e a consulta. A ativação normal move o foco para `main#conteudo` sem criar uma entrada no histórico.
- A02 — Após a renderização de uma nova rota ou troca de ID, a aplicação direciona o foco ao conteúdo. A primeira navegação, Voltar/Avançar e mudanças apenas de consulta ou fragmento não forçam esse foco. Limpar os filtros no estado vazio devolve o foco ao campo de pesquisa.
- A03 — As bordas da pesquisa e dos filtros usam `#808b80`. O contraste calculado é de 3,35:1 contra o fundo da página e 3,55:1 contra branco.
- A04 — O catálogo usa `h2` nos cards e no estado vazio. O mesmo `BookCard` mantém `h3` nos destaques da Home.

Validação automatizada

- `bash scripts/validate.sh` aprovado. Build de produção com 14 rotas pré-renderizadas e 29 testes aprovados em 8 arquivos.
- Mantidos os 24 testes anteriores. Dois testes de navegação tiveram expectativas de destino ou seletor atualizadas para A01 e A04. Cinco novos casos cobrem links, foco entre páginas, histórico simulado, limpeza com hierarquia de títulos e contraste declarado no SCSS.
- Inspeção com JSDOM dos 14 HTMLs pré-renderizados confirmou os 28 destinos de links e um único `main#conteudo` com `tabindex="-1"` por página.
- `git diff --check` aprovado.

**Etapa 6.1 encerrada.** O responsável pelo projeto verificou e aprovou os 14 itens do checklist de validação manual. Com essa aprovação e os 29 testes automatizados aprovados, a revisão de acessibilidade foi concluída.

## Etapa 6.2 — Responsividade e experiência de leitura (18/12/2026)

**Etapa 6.2 encerrada.** O responsável pelo projeto aprovou a validação manual da etapa. A revisão de responsividade foi concluída na branch `feat/qualidade`.

- A05 — Revisados os estilos de Home, Catálogo, Detalhes e Leitor. Calculadas as larguras dos cards pelas regras de CSS para 320, 360, 390, 768, 1024, 1366 e 1920 px, com fontes-base de 16 e 32 px. Também avaliados 568 × 320, 800 × 360 e 844 × 390 em paisagem. Esses cálculos não medem rolagem real.
- Ajustados os pontos de quebra da Home, do catálogo e do rodapé em função do tamanho de fonte padrão. Ajustadas as quebras de texto, a pesquisa, o cabeçalho e o espaço para a legenda das capas na Home. Mantidos os estilos de Detalhes. A altura mínima do iframe foi limitada a 85vh para telas baixas.
- A07 — Mantidos os seis PDFs e os controles existentes fora do iframe. Adicionados seis testes, um por livro, para os destinos e nomes de download nos detalhes e no leitor, a abertura em nova aba e as alternativas anteriores ao iframe.
- Conferidos os HTMLs gerados dos seis livros e leitores, incluindo referências e dimensões declaradas das capas. Em servidor Express local temporário, os seis PDFs do build retornaram HTTP 200 com `application/pdf` e bytes idênticos aos originais. Requisições dos primeiros 32 bytes retornaram HTTP 206 com conteúdo conferido.

### A07 — Ajuste de largura do PDF (18/12/2026)

Durante a validação manual, o responsável relatou uma área escura à direita do PDF em telas menores. O leitor agora acrescenta `#view=FitH` somente ao endereço do iframe, após a validação do caminho pelo `BookService`. O ajuste preserva o CSS, os PDFs e os links de download e abertura em nova aba.

- Durante a emulação de dispositivos pelo DevTools, Chrome e Edge exibiram o PDF de forma inadequada. Nos dois navegadores, o visualizador funcionou corretamente ao redimensionar as janelas manualmente. A causa da diferença observada na emulação não foi comprovada.
- O responsável aprovou o ajuste visual. Foi decidido manter `#view=FitH` exclusivamente no iframe.

### Validação final da Etapa 6.2

- `bash scripts/validate.sh` aprovado com 36 testes automatizados em 8 arquivos. Os testes cobrem o endereço do iframe e a rejeição de caminhos de origem com fragmento prévio.
- Verificadas com JSDOM as 14 rotas pré-renderizadas (Home, Catálogo, seis páginas de detalhes e seis leitores). O fragmento aparece apenas nos seis iframes. Foram conferidos os 12 links de download e os seis links de abertura em nova aba.
- Integridade dos seis PDFs confirmada por comparação byte a byte dos arquivos do build com os originais.
- A aprovação geral não detalhou testes em smartphones e tablets físicos, incluindo Chrome no Android, Safari no iPhone e rotação entre retrato e paisagem nesses dispositivos. Essas verificações não têm confirmação individual.

## Etapa 6.3 — Assets e desempenho (18/12/2026)

- **6.3.1 (A08)** — `books-assets.spec.ts` percorre o catálogo, confere IDs únicos, diretórios permitidos, arquivos regulares não vazios e rejeita links simbólicos. Valida XML e dimensões somente para SVG. Aceita também WebP, AVIF, JPEG e PNG. Para PDFs, permite `null` e verifica os marcadores básicos dos arquivos informados. O acesso ao sistema de arquivos fica restrito aos testes.
- **6.3.2 (A06)** — Testados os atributos de dimensão, texto alternativo e carregamento das imagens da Home, dos cards e dos detalhes. O teste de ações do leitor usa a URL do catálogo e trata livros sem PDF. Mantidos os SVGs e a estratégia de carregamento existente.
- **6.3.3 (A09)** — Criado o [guia de preparação e publicação de PDFs acessíveis](acessibilidade-pdfs.md). A leitura assistiva e a conformidade dos demonstrativos não foram certificadas.
- **6.3.4** — `CI=true bash scripts/validate.sh` e `npm test -- --watch=false` aprovados localmente. Os 36 casos anteriores e 17 novos passaram em 9 arquivos. Build de produção com 274,99 kB iniciais e 76,72 kB de transferência estimada. `git diff --check` aprovado.

Antes do ajuste complementar A06, a inspeção dos 14 HTMLs pré-renderizados confirmou 17 imagens com dimensões e atributo alternativo, 9 com carregamento adiado e `#view=FitH` exclusivo dos 6 iframes. As 6 capas, os 6 PDFs e o favicon (31.842 bytes no total) foram referenciados e conferidos byte a byte entre `public/` e o build.

A revisão avaliou os atributos HTML. Não foram medidos tempos de carregamento em navegador real nem executado um pipeline remoto. A otimização dos arquivos permanece aberta para avaliação com medições, sem conversão ou recompressão nesta etapa.

### A06 — Carregamento seletivo das capas após aviso NG0913

O responsável observou o aviso NG0913 para `mares.svg`. O `BookCard` passou a aceitar o input tipado `imageLoading`, com `lazy` por padrão. No catálogo, `eagerCoverLimit` define o limite de três capas com `eager`. A posição na lista renderizada determina o atributo, inclusive após pesquisa, filtro e limpeza.

- `CI=true bash scripts/validate.sh` aprovado localmente. Passaram 58 testes automatizados em 9 arquivos, incluindo os 53 anteriores e cinco novos sobre a troca de estratégia no card, os destaques da Home e a ordenação das prioridades no catálogo inicial, pesquisado e filtrado.
- O bundle inicial permaneceu em 274,99 kB (76,72 kB de transferência estimada). O bundle do catálogo passou de 7,73 para 7,82 kB (de 2,48 para 2,52 kB de transferência estimada).
- As 14 rotas pré-renderizadas foram preservadas. A inspeção com JSDOM confirmou três capas `eager` no catálogo, incluindo `mares.svg`, e três `lazy`. Na Home, as duas ilustrações mantiveram o carregamento padrão e os três destaques mantiveram `lazy`. As seis capas dos detalhes mantiveram o carregamento padrão. Conferidos os títulos dos cards, dimensões e textos alternativos das 17 imagens.
- A comparação byte a byte entre os originais e o build confirmou a integridade dos 13 assets públicos (31.842 bytes). O fragmento `#view=FitH` permanece exclusivo dos seis iframes. `git diff --check` aprovado.

**Validação complementar aprovada nas condições testadas.** O responsável confirmou no DevTools o carregamento seletivo das capas do catálogo, com `eager` nos três primeiros cards e `lazy` nos demais.

- Durante uma inspeção com rolagem vertical de 808 px, o DevTools exibiu o aviso NG0913 para `jardim.svg`.
- Em novo teste no topo da página, o aviso não apareceu. O console não apresentou erros críticos.
- A causa do aviso não foi determinada. O responsável decidiu manter a implementação atual.

**Pendências da validação final.** Medir quantitativamente o LCP e concluir as verificações complementares ainda não realizadas. Os resultados observados não comprovam a eliminação do aviso em todos os cenários nem uma melhoria do LCP.

## Etapa 6.4 — Qualidade do código e testes (18/12/2026)

**Etapa 6.4 encerrada com ressalva de acessibilidade.** Os apontamentos A10, A11 e A12 foram concluídos no escopo autorizado na branch `feat/qualidade`.

- **6.4.1 — A10.** Home, Catálogo e Detalhes usam `BookService.getCategoryName()`. Categorias desconhecidas, vazias ou indefinidas retornam texto vazio. O `BookCard` continua recebendo o nome para apresentação.
- **6.4.2 — A11.** Organizados imports e controles do catálogo, reaproveitada a preparação de testes da Home e do catálogo e removida somente a regra SCSS `.eyebrow span` sem uso no catálogo.
- **6.4.3 — A10 e A12.** Testes dinâmicos conferem identificadores únicos, nomes preenchidos e a associação de cada livro a uma categoria existente. Categorias sem livros são permitidas. Testado o comportamento de consultas desconhecidas e a ordem dos resultados com espaços em branco.
- **6.4.4 — A12.** Testadas categorias dos destaques e cards, pesquisa sem acentos, seleção exclusiva e retorno a “Todas”, contador acessível, foco ao mudar o fragmento e cliques com modificadores. Dados simulados isolados verificam categoria desconhecida e a remoção e recuperação de ações nos detalhes e no leitor ao mudar de livro.
- **6.4.5 — Validação.** `CI=true bash scripts/validate.sh` aprovado localmente. Os 72 testes automatizados em 9 arquivos passaram sem falhas, incluindo os 58 anteriores preservados e 14 novos. Aplicação e testes passaram no TypeScript com `--noEmit --noUnusedLocals --noUnusedParameters`. `git diff --check` aprovado.

| Bundle bruto | Etapa 6.3 após A06 | Etapa 6.4 |
| --- | ---: | ---: |
| Inicial | 274,99 kB | 274,99 kB |
| Home | 5,47 kB | 5,38 kB |
| Catálogo | 7,82 kB | 7,70 kB |
| Detalhes | 4,71 kB | 4,69 kB |
| Leitor | 3,87 kB | 3,87 kB |

A transferência inicial estimada passou de 76,72 para 76,74 kB. A comparação com o build anterior confirmou as 14 rotas pré-renderizadas, os títulos e o DOM da aplicação (elementos, atributos sem marcadores internos do Angular e texto com espaços normalizados). Permaneceram as três primeiras capas do catálogo com `eager`, as seguintes e os destaques com `lazy`, os 12 downloads, as seis aberturas em nova aba e `#view=FitH` apenas nos seis iframes. Os 13 assets (31.842 bytes) mantiveram seus hashes SHA-256 e foram comparados byte a byte com o build.

**Validação manual.** O responsável pelo projeto aprovou 24 dos 25 itens previstos. Não foram observados novos erros no console durante a validação.

- [ ] **Etapa 6.7 — Item 14.** Verificar com leitor de tela os anúncios do contador do catálogo para zero, um e vários resultados. Esse foi o único item da validação manual da Etapa 6.4 que não foi realizado.

**Pendências anteriores mantidas.** Permanecem em aberto as medições de desempenho, incluindo o LCP, as verificações complementares da Etapa 6.3, a avaliação integral da acessibilidade dos PDFs e a execução do pipeline remoto.

---

## Etapa 6.5 — SEO, identidade visual e footer

**Etapa 6.5 encerrada.** Implementação e validação técnica concluídas na branch `feat/qualidade`. O responsável pelo projeto aprovou os 10 grupos de validação manual. Os apontamentos A13, A14 e A18 foram concluídos no escopo autorizado.

- [x] **6.5.1 e 6.5.2 (A13)** — Centralizar títulos, descrições e metadados textuais Open Graph e Twitter com `TitleStrategy`, `Title`, `Meta` e `BookService`. As descrições identificam o caráter fictício do catálogo. A demonstração usa `noindex, follow` e livros inexistentes usam `noindex, nofollow`. O `robots.txt` permite ler as diretivas. O HTML de entrada também contém `noindex`.
- [x] **6.5.3 (A14)** — Substituir o ícone padrão por livro branco sobre verde arredondado, em SVG e ICO. Conferidos o XML e a decodificação do ICO em 16, 32 e 48 px. Aplicado `theme-color` verde, com o header preservado.
- [x] **6.5.4 (A18)** — Reutilizar o footer com identidade, navegação e categorias, em três colunas no desktop, identidade acima de duas colunas no tablet e uma coluna no celular. Incluídos ano dinâmico com TransferState, crédito à Ampla TecServ e link na mesma aba. Mantido Voltar ao início. Contrastes calculados sobre #315942 de 6,20:1 para texto secundário e 7,52:1 para marca, links e foco.
- [x] **6.5.5** — Integrar as categorias do serviço a `/catalogo?categoria=...`. A URL determina o filtro, com retorno a Todas para valor desconhecido. Todas e a limpeza removem o parâmetro. A pesquisa permanece local. O footer direciona o foco ao conteúdo e os filtros locais preservam o foco.
- [x] **6.5.6 e 6.5.7** — Executar `CI=true bash scripts/validate.sh` com build aprovado e 79 testes aprovados em 11 arquivos. Preservados os 72 anteriores, com seletores de navegação mais específicos. Sete novos testes cobrem metadados, livro inexistente, footer, categorias, histórico, pesquisa, foco e carregamento das capas. TypeScript aprovado com `noEmit`, `noUnusedLocals` e `noUnusedParameters` para aplicação e testes.

Os 14 HTMLs pré-renderizados apresentaram títulos e descrições distintos, metadados esperados sem duplicação, um h1 e um footer por página. Conferidos os destinos internos, os três primeiros cards do catálogo com eager, os demais e os destaques com lazy, os 12 downloads, as seis aberturas em nova aba e `#view=FitH` exclusivo dos seis iframes. Os 15 arquivos públicos (20.003 bytes) foram comparados byte a byte com o build. Os seis PDFs e as seis capas permanecem inalterados. Ao ICO substituído somam-se o SVG e o robots.txt.

| Bundle | Etapa 6.4 | Etapa 6.5 |
| --- | ---: | ---: |
| Inicial | 274,99 kB | 284,42 kB |
| Transferência inicial estimada | 76,74 kB | 79,43 kB |
| Home | 5,38 kB | 5,35 kB |
| Catálogo | 7,70 kB | 8,04 kB |
| Detalhes | 4,69 kB | 4,66 kB |
| Leitor | 3,87 kB | 3,84 kB |

O bundle inicial cresceu 9,43 kB. O footer e o SEO globais usam o BookService, cujos dados agora constam no JavaScript inicial. As quatro páginas continuam com carregamento sob demanda.

- [x] Validar no navegador a hidratação, os metadados, os favicons, o layout com zoom, o teclado, os links, a recarga com categoria, o histórico e o console.

**Pendências**

- [ ] Após definir o domínio, preparar canonical e sitemap. Antes da indexação, revisar as diretivas por rota, publicar apenas imagens sociais aprovadas e reservar dados estruturados editoriais para obras reais verificadas.
- [ ] A exclusão de PDFs da indexação depende do cabeçalho HTTP `X-Robots-Tag: noindex` na hospedagem, reservado à Etapa 6.6. A diretiva noindex não restringe o acesso aos arquivos.
- [ ] Manter medições quantitativas de LCP, verificações complementares de desempenho, acessibilidade integral dos PDFs, pipeline remoto e teste com leitor de tela na Etapa 6.7.

---

# Futuro — Backend

Não implementar nesta fase.

- [ ] Autenticação.
- [ ] Cadastro de usuários.
- [ ] Área administrativa.
- [ ] Cadastro de e-books.
- [ ] Upload de capas.
- [ ] Upload de PDFs.
- [ ] Comentários.
- [ ] Avaliação por estrelas.
- [ ] Cadastro com e-mail e WhatsApp.
