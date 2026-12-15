# Casa dos Sonhos

O [plano de engenharia](https://casadossonhos.systentando.com/engenharia) reúne a obra ativa, os estudos da API e as referências públicas de Amanda e Fernando. Entre pelo painel ou explore o modo de estudo antes de criar uma obra. O navegador reabre o ID local da obra. Sem esse ID, o app inicia no cadastro, sem selecionar outro projeto da lista global.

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
