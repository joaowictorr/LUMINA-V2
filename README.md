# Lumina Livros

Loja virtual de livraria e papelaria. Projeto final de Desenvolvimento Web (Ciência da Computação, CEUB, Turma B).

## Equipe
- Felipe Alvarenga
- João Wíctor Gomes R. de Oliveira
- Leonardo Maneiro
- Nathan Henrique da Silva Carvalho

## Funcionalidades
- Página inicial, catálogo com filtros, categorias, pesquisa e página de produto
- Cadastro, login, logout, edição de perfil, troca de senha e exclusão de conta
- Carrinho com cálculo de subtotal, desconto no PIX (5%), frete e parcelas (até 12x, mínimo de R$ 50 por parcela)
- Favoritos, carrinho e endereço salvos por conta
- Preenchimento de endereço pelo CEP (API ViaCEP)
- Pedidos simulados e histórico em Meus pedidos
- Modo claro e escuro

## Tecnologias
HTML5, CSS3, JavaScript, PHP (PDO), MySQL/MariaDB e XAMPP.

## Como executar
1. Copie a pasta do projeto para `C:\xampp\htdocs`.
2. No XAMPP, inicie o Apache e o MySQL.
3. Importe o `banco.sql` em uma instalação sem o banco `luminadb`. Na pasta do projeto, pelo PowerShell:

       cmd /c "C:\xampp\mysql\bin\mysql.exe -u root < banco.sql"

4. Acesse `http://localhost/NOME-DA-PASTA/homepage.html`.

A conexão fica em `config/conexao.php` (usuário `root`, sem senha, apenas para uso local).
A busca de CEP e as fontes do Google precisam de internet.

Se o Apache não puder ser usado, inicie o MySQL e rode na pasta do projeto `C:\xampp\php\php.exe -S localhost:8000`.

## Usuário de teste
| E-mail | Senha |
|---|---|
| usuarioteste@gmail.com | 123456 |

Conta apenas para demonstração. Ela precisa estar incluída no `banco.sql`.

## Estrutura
| Caminho | Conteúdo |
|---|---|
| `*.html` | Páginas da loja |
| `cadastro.php`, `login.php`, `perfil.php`, `meus-pedidos.php` | Área da conta |
| `auth/` | Processamento de cadastro, login e logout |
| `api/` | Produtos, imagens, sessão, dados da conta, frete e pedidos |
| `includes/` | Sessão, topo, rodapé, menu da conta e tabela de frete |
| `config/` | Conexão com o banco |
| `js/`, `css/` | Scripts e estilos |
| `documentos/`, `img/wireframes/` | Documentação, folder e wireframes |

## Banco de dados (`luminadb`)
| Tabela | Finalidade |
|---|---|
| `usuarios` | Contas |
| `dados_usuario` | Carrinho, favoritos e endereço |
| `produtos` | Catálogo |
| `imagens` | Capas, banners e logotipos |
| `pedidos` | Pedidos simulados |
| `itens_pedido` | Itens de cada pedido |

## Segurança
- Senhas salvas como hash (`password_hash`) e conferidas com `password_verify`
- Consultas preparadas com PDO
- Páginas da conta restritas a usuários logados
