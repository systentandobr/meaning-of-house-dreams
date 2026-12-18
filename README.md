# Casa dos Sonhos

O [plano de engenharia](https://casadossonhos.systentando.com/engenharia) reúne a obra ativa, os estudos da API e as referências públicas de Amanda e Fernando. Entre pelo painel ou explore o modo de estudo antes de criar uma obra. O navegador reabre o ID local da obra. Sem esse ID, o app abre o ateliê local, sem selecionar outro projeto da lista global.

## [Ateliê de projetos e terrenos](https://casadossonhos.systentando.com/casa)

O navegador abre o ateliê quando ainda não há obra conectada. A rota `/casa` também está acessível no painel. A maquete e o desenho compartilham a geometria em metros de oito configurações de estúdios. A casa térrea com varanda é um exercício editável separado. As cenas são esquemáticas, com fachada, esquadrias, degraus e móveis de referência. A visualização 3D usa WebGL 2. A planta funciona sem ele.

- [Pousada Brisa](https://casadossonhos.systentando.com/casa/maquete?modelo=pousada) é uma alternativa da revisão 02 no lote de 12 × 30 m, separada dos oito estudos originais. O térreo tem três estúdios, recepção e área técnica para lavanderia e manutenção. O superior tem três estúdios. As duas salas de 9 m² estão incluídas nos 145,5 m² fechados. A perspectiva é artística. Consulte os dois pisos para localizar os ambientes.
- A opção **Cobrir as três vagas** inclui 37,5 m² de projeção no esforço da etapa de cobertura. A quantidade do abrigo recebe a mesma margem dos telhados e tem preço próprio por m². A variação de prazo é uma hipótese de produtividade. O modelo pressupõe mais duas janelas superiores, acesso envidraçado da recepção e uma porta de serviço. A implantação, os vãos, a circulação, a distribuição técnica e o sistema de garagem precisam de validação profissional.
- Selecione [Ver casa com varanda](https://casadossonhos.systentando.com/casa/maquete?modelo=varanda) na ilustração da varanda. Alterne entre a referência, a fachada em 3D e a planta. **Criar projeto com este modelo** abre o formulário com as dimensões iniciais do estudo térreo. Salvar cria outro projeto. Os detalhes decorativos não adicionam itens ao orçamento.
- Os desenhos do guia são servidos em `/cbcs/v1/` pelo gateway do BI. A [folha de etapas](src/engineering/Illustrations.tsx) associa cada quadro ao código E01 a E08. Os links levam ao plano correspondente. Quando as imagens estão indisponíveis, os títulos, links e desenhos locais continuam acessíveis.
- Use **Criar meu projeto** para nomear e guardar uma simulação neste navegador. O estudo livre e a pasta de cada projeto são separados. **Duplicar** leva os parâmetros, os preços e os endereços, sem avançar a execução da nova obra nem copiar as notas.
- **Comparar** mostra as alternativas com a mesma lista de preços e produtividade. Selecione um desenho para informar endereço, valor do terreno, frete, pacotes de serviços e complementos específicos em **Materiais**. Para testar condições de compra diferentes no mesmo terreno ou a mesma implantação em dois locais, duplique o projeto e compare os projetos salvos. O encaixe nominal desconsidera restrições e precisa de validação. Os anúncios de novembro de 2026 vieram do estudo local da Rota das Emoções.
- O gerador `scripts/exportar_prototipos.py` do repositório de imóveis lê `arquitetura/cenarios.json` e o gerador R02. Os dois térreos anteriores foram transcritos da primeira página dos respectivos PDFs. Rode `python3 scripts/exportar_prototipos.py --check ../projects/construcao/casa-dos-sonhos/src/studio/scenarios.json` na raiz desse repositório. Para regenerar, retire `--check` e revise os resultados. A implantação de 10 × 35 com três vagas reaparece na R01.
- O [modelo](src/studio/model.ts) evita duplicar segmentos de parede no mesmo pavimento ou a área sobreposta de telhados. Descontos de vãos são hipóteses. Não são quantitativos executivos. A área fechada inclui apoio e recepção quando presentes. Não há dimensionamento de fundações, estrutura, instalações, conforto térmico ou mão de obra. A taxa de blocos, margem, horas, esperas e tamanho da equipe são cenários de cálculo. Os preços opcionais de setembro de 2024 são três exemplos do catálogo regional do backend e só preenchem valores ausentes.
- Em **Equipe e prazo**, as horas-base e a equipe alimentam um cronograma sequencial em dias úteis. O avanço informado é por configuração e fica separado das entregas de engenharia e do cronograma conectado. Em **Vídeos**, escolha uma fonte e confirme em **Levar à etapa**. **Perguntar** usa busca local, fichas e cálculos. O consultor opcional da OpenAI roda no guia local e não recebe o projeto automaticamente.
- A prévia usa `casa:previa:v1`, os projetos locais usam `casa:maquetes:v1` e os registros da etapa seguem `casa:engenharia:v1:<id-local>:<cenário>`. **Exportar estudo** baixa as premissas, cálculos, alternativas e registros do projeto em JSON. Os arquivos são privados e não são sincronizados nem reimportados automaticamente. Use o cadastro conectado para a obra do servidor. O ateliê não substitui os dados dessa obra.

## Fluxo de planejamento

Sem obra aberta, o **Modo de estudo** permite editar um rascunho por navegador, inclusive quando o catálogo não responde. Ele fica em `casa:engenharia:rascunho:v1`. O dossiê desse modo traz `mode=draft` e `project=null`. Ao abrir uma obra, use **Ver rascunho local** ou **Copiar para etapas vazias**. A cópia é explícita, preserva o original e ignora as etapas já registradas na obra. Os dados de projeto, as estimativas automáticas e a consulta regional de fornecedores dependem da API.

- Em **Plano da etapa**, confira as entregas, registre responsáveis, prazos e decisões. Os dados do terreno, planta, quantitativos, orçamento, cronograma e verificações vêm do projeto salvo, mesmo quando o painel mantém uma simulação aberta. A revisão de uma entrega é separada da execução física do cronograma.
- Em **Recursos**, registre uma necessidade ou use **Cotar** para copiar um quantitativo preliminar. Informe fornecedor, data, quantidade, unidade, preço e frete. Uma proposta usa quantidade × preço unitário mais o frete informado. Registros sem quantidade ou preço permanecem a cotar. Preços e fornecedores do catálogo são referências experimentais. Não há compra nem envio de pedidos.
- Em **Acervo CBCS**, pesquise os títulos, técnicas e fichas da biblioteca pública. Vincule fontes à etapa. O [guia local](http://127.0.0.1:8765/) permite procurar nas falas completas e devolver uma referência em `/engenharia#video/ID/SEGUNDO`, `#tecnica/T01` ou `#ficha/F01`. A inclusão exige escolha explícita. O site não consulta o SQLite local.
- **Exportar dossiê** baixa JSON com contexto da obra, estudos, ambientes, fases, entregas, propostas e referências. Trate o arquivo como privado. As anotações e propostas ficam no armazenamento local do navegador, na chave `casa:engenharia:v1:<id>`, sem sincronização entre dispositivos. Preserve o arquivo antes de limpar dados do navegador.

O [mapeamento](src/domain/cbcs/plan.ts) liga as oito etapas de estudo aos pacotes e fases existentes da API. Use os prazos do cronograma para a sequência de execução. Etapas sem composição própria exigem levantamento adicional. Os materiais escolhidos no painel ficam em um grupo separado. Não somamos propostas alternativas à estimativa paramétrica. O resultado apoia estudo preliminar e depende de validação dos profissionais responsáveis pela obra.

## Atualização e testes

O [recorte público](src/domain/cbcs/archive.json) contém títulos, identificadores, sínteses, exercícios e links temporais. Gere-o a partir da raiz do repositório `imoveis-bi` com `python3 scripts/exportar_cbcs.py ../projects/construcao/casa-dos-sonhos/src/domain/cbcs/archive.json`. Use `--check` para conferir a consistência. Transcrições e notas do guia permanecem fora do frontend.

Sem resposta do catálogo, a busca em **Recursos** usa uma [lista local](src/domain/cbcs/materials.json) com identificador, nome, categoria e unidade. Para atualizar essa lista a partir da versão revisada do backend, execute `node scripts/materials.mjs ../../../backend-monorepo/golang/casa-dos-sonhos/data/materials.json` na raiz deste frontend. O arquivo não inclui preços nem fornecedores.

Rode `pnpm test`, `pnpm run build` e `pnpm run audit:security`. No desenvolvimento, use a API local do Casa dos Sonhos na porta 8889 e `pnpm dev`. O [gateway](Caddyfile) de produção usa `/gateway`. Veja [Railway](RAILWAY.md).

## Referência do template

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
