# Lumina V2 📚✨

Plataforma web de e-commerce desenvolvida para uma livraria e papelaria, oferecendo navegação por categorias, catálogo completo de produtos, sistema de busca, lista de favoritos, carrinho de compras e documentação institucional.

---

## 🚀 Funcionalidades

- **Página Inicial (`homepage.html`):** Vitrine com banners promocionais, destaques e marcas parceiras.
- **Catálogo e Categorias (`catalogo.html` & `categorias.html`):** Listagem dinâmica de livros e itens de papelaria com filtragem por categoria.
- **Página de Produto (`paginas-produtos/produto.html`):** Visualização detalhada de cada item, especificações e opções de compra.
- **Pesquisa (`pesquisar.html`):** Busca rápida por títulos, autores ou produtos no catálogo.
- **Favoritos (`favoritos.html`):** Gerenciamento de itens salvos pelo usuário.
- **Carrinho de Compras (`carrinho.html`):** Adição, remoção, alteração de quantidade e cálculo de resumo do pedido.
- **Institucional e Documentação (`empresa.html` & `documento.html`):** Informações sobre a marca, identidade visual, wireframes e arquivos de planejamento em PDF.

---

## 📁 Estrutura do Projeto

```text
LUMINA-V2/
├── css/
│   └── main.css                  # Estilização global e responsividade
├── documentos/
│   ├── DocumentoDePlanejamento.pdf
│   └── Folder-Institucional-Lumina.pdf
├── img/
│   ├── banners/                  # Banners promocionais da home e campanhas
│   ├── logo/                     # Logotipos e ícones da marca (SVG)
│   ├── parceiros/                # Logos de editoras e marcas parceiras
│   ├── produtos/                 # Imagens dos itens do catálogo
│   └── wireframes/               # Protótipos e wireframes do projeto
├── js/
│   ├── carrinho.js               # Lógica do carrinho de compras
│   ├── catalogo.js               # Renderização e filtros do catálogo
│   ├── homepage.js               # Scripts da página inicial
│   ├── main.js                   # Funções globais, navegação e estado compartilhado
│   ├── pesquisar.js              # Lógica da barra e página de pesquisa
│   ├── produto.js                # Carregamento dinâmico da página de produto
│   └── produtos-dados.js         # Base de dados dos produtos
├── paginas-produtos/
│   └── produto.html              # Template de detalhes do produto
├── carrinho.html                 # Página do carrinho
├── catalogo.html                 # Página do catálogo geral
├── categorias.html               # Página de navegação por categorias
├── documento.html                # Página de documentação do projeto
├── empresa.html                  # Página institucional ("Sobre nós")
├── favoritos.html                # Página de itens favoritos
├── homepage.html                 # Página inicial
├── pesquisar.html                # Página de resultados de busca
└── README.md                     # Documentação do repositório
```

---

## 🛠️ Tecnologias Utilizadas

- **HTML5** semântico
- **CSS3** (layout responsivo e estilização customizada)
- **JavaScript (ES6+)** puro (manipulação de DOM, `localStorage` e renderização dinâmica)

---

## 💻 Como Executar Localmente

1. **Clone o repositório:**
   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   ```
2. **Acesse a pasta do projeto:**
   ```bash
   cd LUMINA-V2
   ```
3. **Abra no navegador:**
   - Abra o arquivo `homepage.html` diretamente no seu navegador, ou utilize a extensão **Live Server** no VS Code para uma melhor experiência de desenvolvimento.

---

## 📦 Como Atualizar o Repositório (Git)

Após adicionar ou editar arquivos localmente (como este `README.md`), execute:

```bash
git add .
git commit -m "Atualiza README.md com a nova estrutura do projeto"
git push origin main
```