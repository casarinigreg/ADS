# Titulo do documento

## 1. Contexto

A AquaTech opera aquários com diferentes características (alguns são de água doce, outros de água salgada). Cada aquário mantém uma população de espécies específicas e precisa seguir parâmetros de qualidade para garantir o bem-estar dos peixes.

Hoje, as informações sobre as espécies estão espalhadas em planilhas e conversas informais. Isso gerou três problemas recorrentes:

Espécies diferentes estão sendo cadastradas com nomes iguais ou variações (ex.: “Peixe Dourado”, “peixe-dourado”, “Peixe dourado”), o que dificulta saber o que já existe.
Em algumas situações, uma espécie foi associada a um aquário com tipo de água incompatível, causando mortalidade e prejuízo.
A equipe não consegue visualizar facilmente todas as espécies cadastradas nem filtrar por características importantes (tipo de água, tamanho, etc.).

A diretoria decidiu centralizar esse controle no sistema web já utilizado pela equipe. O sistema já possui cadastro de empresas, usuários, aquários e um painel de gestão. Cada aquário pertence a uma empresa e já pode ser listado no painel.


## 2. Objetivo

Permitir que sejam cadastradas novas espécies nos aquarios e manter informações atualizada mantendo um padrão de qualidade, podendo visualizar rapidamente os aquarios associados para tomada de decisões antes de inserir novas informações

## 3. Escopo

A nova funcionalidade precisa permitir que a equipe cadastre espécies, associe essas espécies a aquários e mantenha as informações atualizadas. Além disso, o time de operação quer visualizar rapidamente o que está associado a um aquário específico e tomar decisões antes de novas populações serem inseridas. Sendo feitas as alterações necessárias em todos os arquivos, inclusive no banco de dados.


## 4. Funcionalidades

funcionalidade para cadastro de novos aquários, definindo especificações para certos tipos de peixe, definindo a temperatura e o tipo de agua presentes no aquario em sua criação, deve ser permitida edição após a criação dos aquários

inserir e editar novas espécies em cada aquário, não sendo possível inserir espécies repetidas.
não deve ser permitido inserir espécies incoerentes com as especificações do aquários

visualizar rapidamente os aquários e as espécies nele.

atualizar o banco de dados com as tabelas necessárias para a inserção e edição das espécies associadas a cada aquario

## 5. Regras de negócio

cada aquario precisa seguir as especficações para a ambientação de cada espécie inserida nele, campos como tipo da agua de cada peixe, tamanho do peixe e condições de sobrevivência, podenso ser visualizadas nas informações do aquário e de cada peixe especificamente.

um peixe pode estar em um aquario e um aquario pode ter vários peixes, leve isso em consideração para criar as foreign keys do banco de dados e as associações das tabelas


## 6. Interface

antes de mostrar as especies, é necessario um menu com todos os aquarios, para clicarmos e mostrar suas especies

A visualização do aquário será feita em formato de tabela, mostrando as espécies presentes nele também como um menu interativo, onde poderemos clicar para ver suas especificações e editá-las caso necessário.

adicione também filtros para tipo de agua dos aquarios


## 7. Critérios de aceitação

Defina condições objetivas para verificar se as funcionalidades foram implementadas corretamente.

menus interativos funcionando.

visualização para funcionário rápida.

edição funcionando, atualizando o banco de dados diretamente pelo site.
