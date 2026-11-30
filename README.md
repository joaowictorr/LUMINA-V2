# Lumina V2 📚✨

Plataforma web de e-commerce desenvolvida para uma livraria e papelaria, oferecendo navegação por categorias, catálogo de produtos, sistema de busca, lista de favoritos, carrinho de compras e documentação institucional.

O projeto utiliza uma arquitetura integrada entre front-end, back-end em PHP e banco de dados relacional MySQL/MariaDB.

---

## 🚀 Funcionalidades

- **Página inicial:** banners promocionais, lançamentos, destaques e marcas parceiras.
- **Catálogo e categorias:** listagem dinâmica de produtos, filtros por gênero e paginação.
- **Página de produto:** descrição, resenha, ficha técnica, preço, estoque e recomendações.
- **Pesquisa:** busca por títulos e autores.
- **Favoritos:** gerenciamento dos produtos salvos pelo usuário.
- **Carrinho de compras:** adição, remoção, alteração de quantidade e cálculo de valores.
- **Institucional e documentação:** informações sobre a marca, identidade visual e planejamento.
- **Integração com banco de dados:** carregamento dinâmico dos produtos e imagens por meio de APIs em PHP.

---

## 📁 Estrutura do Projeto

```text
LUMINA-V2/
├── api/
│   ├── imagem.php
│   └── produtos.php
├── config/
│   └── conexao.php
├── css/
│   └── main.css
├── documentos/
├── img/
│   ├── banners/
│   ├── logo/
│   ├── parceiros/
│   ├── produtos/
│   └── wireframes/
├── js/
│   ├── carrinho.js
│   ├── catalogo.js
│   ├── homepage.js
│   ├── main.js
│   ├── pesquisar.js
│   ├── produto.js
│   └── produtos-api.js
├── paginas-produtos/
│   └── produto.html
├── banco.sql
├── carrinho.html
├── catalogo.html
├── categorias.html
├── documento.html
├── empresa.html
├── favoritos.html
├── homepage.html
├── pesquisar.html
└── README.md
```

---

## 🛠️ Tecnologias Utilizadas

- HTML5
- CSS3
- JavaScript (ES6+)
- PHP
- PDO
- MySQL/MariaDB
- Apache
- XAMPP
- Git e GitHub

---

## 🗄️ Banco de Dados

O banco de dados `luminadb` possui seis tabelas:

| Tabela | Finalidade |
|---|---|
| usuarios | Armazenamento dos usuários |
| produtos | Informações dos produtos |
| imagens | Armazenamento das imagens em formato binário |
| pedidos | Registro dos pedidos |
| itens_pedido | Produtos associados aos pedidos |
| contatos | Mensagens de contato |

O arquivo `banco.sql` contém a estrutura do banco, os relacionamentos e os dados iniciais do catálogo.

### Dados iniciais

- 70 produtos.
- 70 capas de livros.
- 6 banners promocionais.
- 3 logotipos e ícones.
- 12 imagens de parceiros.
- 91 imagens armazenadas no banco de dados.

---

## 🔌 APIs

| Endpoint | Finalidade |
|---|---|
| `api/produtos.php` | Retorna os dados dos produtos em JSON |
| `api/imagem.php?id=ID` | Retorna uma imagem pelo identificador |
| `api/imagem.php?categoria=CATEGORIA&nome=ARQUIVO` | Retorna uma imagem pela categoria e pelo nome |

---

## 💻 Como Executar Localmente

### 1. Instalar o XAMPP

Instale o XAMPP e inicie os serviços Apache e MySQL pelo painel de controle.

### 2. Clonar o repositório

No terminal:

```bash
cd C:\xampp\htdocs
git clone https://github.com/joaowictorr/LUMINA-V2.git
cd LUMINA-V2
```

### 3. Importar o banco de dados

Abra o PowerShell na pasta do projeto e execute:

```powershell
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root < banco.sql"
```

O comando considera a configuração padrão do XAMPP, com o usuário root sem senha.

A importação deve ser realizada em uma instalação nova, sem tabelas previamente existentes no banco `luminadb`.

### 4. Configurar a conexão

Verifique as configurações do arquivo `config/conexao.php`:

- Host: localhost
- Banco: luminadb
- Usuário: root
- Senha: vazia, na configuração padrão do XAMPP.

Essas configurações são destinadas exclusivamente ao ambiente de desenvolvimento local.

### 5. Acessar o sistema

Abra no navegador:

http://localhost/LUMINA-V2/homepage.html

Não abra os arquivos HTML diretamente pelo explorador de arquivos nem utilize o Live Server como substituto do Apache.

---

## 📦 Controle de Versão

O projeto utiliza Git e GitHub para desenvolvimento colaborativo.

Cada integrante deve trabalhar em sua própria branch e solicitar a integração das alterações à branch principal por meio de Pull Requests.

---

## 📌 Estado do Projeto

O projeto encontra-se em desenvolvimento, com o catálogo de produtos e as imagens integrados ao banco de dados.

As tabelas de usuários, pedidos, itens de pedido e contatos estão preparadas para as próximas etapas de implementação do back-end.