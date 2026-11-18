# Plano de Implementação — Espécies e Associação Aquário ↔ Espécie

Resumo
-------
Plano de implementação para adicionar o recurso "Espécies" ao projeto web-data-viz (AquaTech). O objetivo é permitir cadastrar espécies, associá-las a aquários, aplicar regras de compatibilidade (tipo de água) e prover UI para visualização/edição. Este arquivo descreve arquivos a alterar/criar, componentes, modelo de dados, endpoints, regras de negócio, decisões técnicas, etapas numeradas e como validar cada etapa.

Objetivo
--------
Centralizar o cadastro de espécies, impedir duplicidade por variações de nome, evitar associações incompatíveis com o tipo de água do aquário e permitir visualização rápida das espécies por aquário.

Arquivos — alterados / criados
--------------------------------
Alterados (mínimo necessário)
- `src/database/script-tabelas.sql` — adicionar DDL das novas tabelas/colunas ou criar migration separada.
- `src/models/aquarioModel.js` — corrigir `cadastrar` (sintaxe do INSERT) e adicionar `buscarPorId` e `atualizar`.
- `src/controllers/aquarioController.js` — aceitar/retornar `tipo_agua` e `temperatura` quando relevante.
- `app.js` — registrar nova rota `app.use('/especies', require('./src/routes/especies'))`.

Criados
- `src/models/especieModel.js` — CRUD da entidade `especie` e queries de associação.
- `src/controllers/especieController.js` — regras de negócio: normalização, duplicidade, compatibilidade e endpoints.
- `src/routes/especies.js` — rotas REST para espécies e associações aquário↔espécie.
- `public/dashboard/aquarios-especies.html` — nova página estática para gerenciar aquários e espécies.
- `public/js/aquarios.js` — script frontend: menu de aquários, tabela de espécies, formulários e filtros.
- (opcional) `src/database/migration_especies.sql` — arquivo separado de migração.

Componentes
-----------
Backend
- Model (`especieModel.js`): SELECT/INSERT/UPDATE/DELETE em `especie` e `aquario_especie`.
- Controller (`especieController.js`): normalização de nomes, validações (tipo de água, duplicidade), lógica de associação e respostas HTTP claras.
- Rotas (`especies.js`): endpoints para CRUD de espécies, listagem por aquário, associação e desassociação.

Frontend
- Página estática que reutiliza `sessionStorage.AQUARIOS` (populado em login) para montar menu lateral de aquários.
- Tabela interativa com espécies associadas ao aquário selecionado.
- Formulário para criar/escolher espécie e associar ao aquário (busca por nome + criação se não existir).
- Filtro por `tipo_agua` (filtra aquários no menu) e busca por nome de espécie.

Modelo de dados (DDL sugerido)
------------------------------
As instruções abaixo podem ser adicionadas ao `script-tabelas.sql` ou aplicadas via migration.

-- Alterar tabela aquario (adicionar colunas)
```sql
ALTER TABLE aquario
  ADD COLUMN tipo_agua VARCHAR(16) DEFAULT 'doce',
  ADD COLUMN temperatura DECIMAL(5,2) NULL;
```

-- Tabela de espécies (catálogo)
```sql
CREATE TABLE especie (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  nome_normalizado VARCHAR(120) NOT NULL,
  tipo_agua VARCHAR(16) NOT NULL,
  tamanho VARCHAR(50),
  condicoes TEXT,
  UNIQUE KEY uq_especie_nome_normalizado (nome_normalizado)
);
```

-- Tabela de associação aquario ↔ especie
```sql
CREATE TABLE aquario_especie (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fk_aquario INT NOT NULL,
  fk_especie INT NOT NULL,
  quantidade INT DEFAULT 1,
  data_insercao DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_aquario_especie (fk_aquario, fk_especie),
  FOREIGN KEY (fk_aquario) REFERENCES aquario(id) ON DELETE CASCADE,
  FOREIGN KEY (fk_especie) REFERENCES especie(id) ON DELETE CASCADE
);
```

Regras de negócio principais
----------------------------
- Cada espécie tem `nome`, `tipo_agua` ('doce' | 'salgada'), `tamanho` e `condicoes`.
- Nome das espécies é normalizado (trim, lowercase, collapse espaços, remover pontuação) e único por `nome_normalizado`.
- Associação é many-to-many via `aquario_especie`.
- Não permitir associar espécie a aquário com `tipo_agua` incompatível (API deve bloquear com 400 e mensagem clara).
- Não permitir duplicidade de associação (UNIQUE no DB e verificação no controller).
- Ao tentar cadastrar espécie com nome já existente (mesma normalização), não criar nova: retornar o registro existente (ou 409 indicando conflito). Preferência: retornar 200/201 com id existente e mensagem.
- Ao alterar `tipo_agua` de um aquário: política a decidir (bloquear mudança se existirem espécies incompatíveis ou exigir remoção manual). Recomenda-se bloquear e retornar lista de espécies incompatíveis para o usuário.

API proposta (endpoints principais)
-----------------------------------
- POST /especies/cadastrar
  - body: { nome, tipo_agua, tamanho?, condicoes? }
  - cria espécie (aplica normalização). Se já existir, retorna info do existente.

- GET /especies?tipo_agua=&query=
  - lista espécies (filtros: tipo_agua, busca por nome)

- GET /aquarios/:aquarioId/especies
  - retorna espécies associadas ao aquário

- POST /aquarios/:aquarioId/especies
  - body: { especieId } OR { nome, tipo_agua, ... } (aceita criar+associar em um passo)
  - valida compatibilidade e duplicidade

- PUT /aquarios/:aquarioId/especies/:especieId
  - editar associação (p.ex. quantidade)

- PUT /especies/:id
  - editar dados da espécie (se alterar nome, recalcular `nome_normalizado` e validar duplicidade)

Responses e códigos sugeridos
- 201 Created — recurso criado
- 200 OK — sucesso para leituras e atualizações simples
- 204 No Content — leitura sem resultados
- 400 Bad Request — validação / incompatibilidade (ex.: tipo de água)
- 409 Conflict — duplicidade detectada (DB unique)
- 500 Internal Server Error — erro inesperado

Fluxo da interface (resumido)
-----------------------------
1. Usuário faz login (fluxo existente). `sessionStorage.AQUARIOS` contém aquários do usuário (agora com `tipo_agua`/`temperatura`).
2. Página `aquarios-especies.html` lê `sessionStorage.AQUARIOS` e monta menu lateral de aquários (incluindo filtro por `tipo_agua`).
3. Ao clicar em um aquário: GET `/aquarios/:id/especies` e renderizar tabela de espécies.
4. Botão "Adicionar Espécie": abrir modal com campo de busca por nome. Busca chama GET `/especies?query=`. Se não encontrar, permitir criar (POST /especies/cadastrar) e em seguida POST `/aquarios/:id/especies` para associar.
5. Edição de espécie: editar dados globais (PUT /especies/:id) ou editar associação (quantidade) via endpoint de associação.

Decisões técnicas
------------------
- Manter stack atual: Express + arquivo estático front-end + fetch. Evitar frameworks adicionais para alteração mínima.
- Normalização de nomes no servidor (controlador) e índice UNIQUE no banco (defesa em profundidade).
- Fechar buraco imediato: consertar `INSERT` quebrado em `aquarioModel.cadastrar` (sintaxe atual está incorreta).
- SQL parametrizado é recomendado como follow-up (migrar de template strings para prepared statements do `mysql2`) para prevenir SQL injection.
- Política de mudança de `tipo_agua` do aquário: bloquear quando existirem espécies incompatíveis e retornar lista para o usuário — evita perda de dados/acidentes.

Etapas numeradas e validação
---------------------------
1) Preparar o banco de dados (DDL)
   - Ações:
     - Adicionar colunas em `aquario` e criar tabelas `especie` e `aquario_especie` no `script-tabelas.sql` ou via migration.
   - Como validar:
     - No MySQL: `SHOW TABLES;` — verificar `especie` e `aquario_especie`.
     - `DESCRIBE aquario;` — verificar colunas `tipo_agua` e `temperatura`.
     - Teste de inserção e constraint:
```sql
INSERT INTO especie (nome, nome_normalizado, tipo_agua) VALUES ('Peixe Dourado','peixe-dourado','doce');
SELECT * FROM especie WHERE nome_normalizado='peixe-dourado';
-- tentativa de duplicar deve falhar
INSERT INTO especie (nome, nome_normalizado, tipo_agua) VALUES ('peixe-dourado','peixe-dourado','doce');
```
     - Resultado esperado: primeira insert cria registro; segunda falha por `ER_DUP_ENTRY`.

2) Corrigir `aquarioModel.cadastrar` e expor leitura/atualização de aquário
   - Ações:
     - Corrigir SQL do `INSERT` (atual file tem sintaxe invertida).
     - Adicionar `buscarPorId(id)` e `atualizar(id, dados)` no model.
   - Como validar:
     - Usar rota POST `/aquarios/cadastrar` com body incluindo `tipo_agua` e `temperatura` (curl/test via Postman):
```bash
curl -X POST http://localhost:${PORTA_APP}/aquarios/cadastrar \
  -H 'Content-Type: application/json' \
  -d '{"descricao":"Teste A1","idUsuario":1,"tipo_agua":"doce","temperatura":22.5}'
```
     - `SELECT * FROM aquario WHERE descricao='Teste A1'` deve mostrar `tipo_agua='doce'` e `temperatura=22.5`.

3) Implementar modelos e controllers de espécie
   - Ações:
     - Criar `especieModel.js` com funções: `buscarPorNormalizado`, `cadastrar`, `listar`, `buscarPorId`.
     - Criar `especieController.js` com normalização e tratamento de duplicidade.
   - Como validar:
     - Testar criação via endpoint:
```bash
curl -X POST http://localhost:${PORTA_APP}/especies/cadastrar \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Peixe Dourado","tipo_agua":"doce","tamanho":"pequeno"}'
```
     - Esperado: 201 com JSON do registro.
     - Teste duplicidade (variante de nome) deve retornar o mesmo `id` ou 409 claramente tratado.

4) Implementar associação aquario ↔ especie e validação de compatibilidade
   - Ações:
     - Endpoint POST `/aquarios/:id/especies` que aceita `especieId` ou objeto `nome` (criar+associar).
     - Validar `aquario.tipo_agua === especie.tipo_agua` antes do INSERT em `aquario_especie`.
   - Como validar:
     - Associe uma espécie compatível (esperado: 201):
```bash
curl -X POST http://localhost:${PORTA_APP}/aquarios/1/especies \
  -H 'Content-Type: application/json' \
  -d '{"especieId": 1}'
```
     - Tentar associar espécie incompatível: resposta 400 com mensagem explicativa e STATUS 400.

5) Registrar rotas e integrar com `app.js`
   - Ações:
     - Criar `src/routes/especies.js` e `app.use('/especies', ...)`.
   - Como validar:
     - Reiniciar servidor e executar `curl http://localhost:${PORTA_APP}/especies` — deve retornar 200 (lista) ou 204.

6) Frontend: página e script
   - Ações:
     - Criar `public/dashboard/aquarios-especies.html` e `public/js/aquarios.js`.
     - Reutilizar `sessionStorage.AQUARIOS` para montar menu lateral; adicionar callbacks para carregar espécies por aquário.
   - Como validar (fluxo manual):
     1. Fazer login com `login.html` para popular `sessionStorage.AQUARIOS`.
     2. Abrir `public/dashboard/aquarios-especies.html`.
     3. Ver menu com aquários; clicar em um aquário deve disparar GET `/aquarios/:id/especies` e renderizar tabela.
     4. Criar nova espécie compatível via UI; verificar que tabela atualiza e DB reflete inserção (`SELECT` no MySQL).

7) Cenários de borda, concorrência e política de alteração de `tipo_agua`
   - Ações:
     - Simular duas requisições simultâneas criando a mesma espécie (teste de concorrência).
     - Testar alteração de `tipo_agua` do aquário quando houver espécies incompatíveis.
   - Como validar:
     - Resultado concorrência: um request cria o recurso; outro obtém 409/recebe id existente; não devem ser criadas duplicatas.
     - Alteração de `tipo_agua` deve ser rejeitada se existirem espécies incompatíveis (retornar 400 com lista de espécies conflitantes).

Critérios de aceitação (mapeados à especificação)
-----------------------------------------------
- Menus interativos funcionando: menu de aquários carregado a partir de `sessionStorage.AQUARIOS` e clique exibe espécies.
- Visualização rápida: lista/filtragem client-side sem navegação completa; virar requisição por fetch.
- Edição funcionando e atualizando o banco: editar espécie/associação via UI reflete no MySQL (
  validar com SELECT após operação).

Riscos e melhorias futuras
-------------------------
- Risco de SQL injection (uso atual de template strings). Mitigação: migrar para queries parametrizadas (`mysql2` prepared statements).
- Migrações: usar ferramenta de migração para versionamento do esquema (ex.: Flyway, Knex, Sequelize).
- Testes automatizados: adicionar testes de integração (supertest) e unitários nos controllers.
- UX: implementar autocomplete/typeahead ao buscar espécies.

Próximos passos sugeridos
------------------------
1. Aplicar alterações mínimas no banco (etapa 1).
2. Corrigir `aquarioModel.cadastrar` para permitir o resto das implementações.
3. Implementar models/controllers de espécie e rotas.
4. Implementar UI e testes manuais conforme validações acima.

Observação final
----------------
Este documento foi escrito para implementação incremental com impacto mínimo ao código existente. Se você desejar, eu posso gerar esboços (stubs) dos arquivos listados (controllers, models, rotas e HTML/JS) com comentários TODO para acelerar a implementação — informe se prefere que eu gere esses arquivos agora.
