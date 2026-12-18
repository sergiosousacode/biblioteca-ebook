# Preparação e publicação de PDFs acessíveis na Entrelinhas

Este guia orienta quem prepara, revisa e publica os e-books. Conserve o documento
editável para corrigir problemas na origem e repetir a exportação.

## 1. Preparar a obra

- [ ] Confira se o título e a autoria correspondem ao catálogo. Preencha também
  os metadados de título e autor do PDF. Configure a exibição do título da obra
  na janela do leitor quando a ferramenta oferecer essa opção.
- [ ] Defina o idioma principal do documento, por exemplo `pt-BR` para português
  brasileiro. Identifique trechos em outros idiomas quando aplicável.
- [ ] Use estilos de título em ordem hierárquica, parágrafos, listas e tabelas
  com cabeçalhos associados. Preserve a ordem dos versos e das estrofes.
- [ ] Mantenha texto pesquisável e selecionável. Para páginas digitalizadas,
  aplique reconhecimento de texto e revise o resultado, inclusive os acentos.
- [ ] Descreva imagens informativas no contexto da obra. Marque ornamentos e
  cabeçalhos repetidos sem conteúdo novo como artefatos decorativos.
- [ ] Use links descritivos, contraste legível e outras indicações além da cor.
  Em obras longas, inclua sumário navegável e marcadores de capítulos.

## 2. Exportar e verificar o documento

- [ ] Exporte como PDF marcado, preservando a estrutura semântica, os links,
  os marcadores e o idioma. Confira a árvore de estrutura após a exportação.
- [ ] Confira a ordem de leitura de colunas, notas, legendas e imagens. Verifique
  se a ordem de tabulação dos links acompanha o texto.
- [ ] Pesquise e copie amostras com acentuação e pontuação para conferir a
  extração de caracteres. Verifique se o documento permite acesso assistivo.
- [ ] Execute um verificador de acessibilidade de PDF quando disponível.
  Registre a ferramenta e examine os avisos que exigem julgamento humano.
- [ ] Com leitor de tela, confira a pronúncia, navegue por títulos e links e
  leia trechos representativos, incluindo a transição entre páginas.
- [ ] Verifique ampliação, contraste, cortes de texto e reorganização do conteúdo
  nos leitores que suportam esse recurso. Teste também o uso apenas por teclado.

## 3. Conferir a publicação

1. Para o catálogo local, salve a obra em `public/ebooks/`. Use um nome com
   letras minúsculas sem acentos, números e hífens, seguido de `.pdf`. Informe
   o caminho público em `pdfUrl`, por exemplo `/ebooks/minha-obra.pdf`. Mantenha
   `null` quando o livro ainda não tiver arquivo disponível.
2. Execute `bash scripts/validate.sh` na raiz do projeto. Confira a associação
   entre livro, capa e documento. O teste de integridade verifica caminho,
   arquivo regular não vazio e marcadores básicos `%PDF-` e `%%EOF`.
3. Em ambiente de teste, abra o livro pelos detalhes e pelo leitor. Verifique
   o tipo de resposta `application/pdf`, o conteúdo, a navegação e o zoom.
   Confira o download nos dois locais e abra o arquivo salvo. Compare os bytes
   com o original aprovado para distribuição.
4. Teste também a abertura em nova aba e o acesso aos controles quando o
   navegador não exibir o PDF incorporado. O fragmento `#view=FitH` é aplicado
   apenas ao iframe. O resultado visual depende do leitor utilizado.
5. Registre a versão da obra, a data, os dispositivos, os navegadores, as
   tecnologias assistivas e os resultados. Identifique as verificações pendentes.
   Corrija barreiras no arquivo de origem e repita a revisão da versão exportada.

## Limites das verificações e situação dos demonstrativos

Os marcadores do arquivo ajudam a identificar arquivos incorretos ou truncados.
Eles não comprovam que todas as páginas abrem, que a ordem de leitura é adequada
ou que o documento atende à WCAG ou ao PDF/UA. A presença de texto alternativo
na capa da página web também não descreve as ilustrações internas do PDF.

Os seis PDFs demonstrativos da Etapa 6.3 contêm texto e duas páginas cada.
Na inspeção da estrutura disponível não foram encontrados idioma declarado
(`/Lang`), estrutura de marcação (`/StructTreeRoot` e `/MarkInfo`) ou metadados
de título e autor (`/Title` e `/Author`). Título e autoria aparecem no texto.
A leitura assistiva desses arquivos e a conformidade PDF/UA permanecem sem
confirmação. Os demonstrativos foram preservados.

## Referências do W3C

- [Ordem de leitura e tabulação em PDFs](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF3)
- [Idioma padrão do documento](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF16)
- [Título do PDF nos metadados](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF18)
