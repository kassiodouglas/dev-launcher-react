# DevLauncher - Guia de Instalação e Execução

Este guia foi criado para ajudá-lo a rodar o **DevLauncher** na sua máquina local, mesmo que você não tenha experiência prévia com React ou desenvolvimento web moderno.

O DevLauncher é uma aplicação que roda no navegador para gerenciar seus projetos locais, anotações e ambientes.

---

## 🏗️ Pré-requisitos (O que você precisa instalar antes)

Antes de começar, você precisa de dois programas instalados no seu computador:

1.  **Node.js** (O motor que roda o projeto):
    *   Baixe a versão **LTS** (Long Term Support) aqui: [https://nodejs.org/](https://nodejs.org/)
    *   Instale com as configurações padrão (Next, Next, Finish).
2.  **VS Code** (Editor de código recomendado):
    *   Baixe aqui: [https://code.visualstudio.com/](https://code.visualstudio.com/)

---

## 🚀 Passo 1: Criar a Base do Projeto

Como os arquivos que você tem estão em TypeScript/React (`.tsx`), o navegador não consegue lê-los diretamente. Precisamos de uma ferramenta chamada **Vite** para "traduzir" o código.

1.  Abra o seu terminal (No Windows: Pressione `Win + R`, digite `cmd` e dê Enter, ou abra o terminal do VS Code).
2.  Navegue até a pasta onde quer criar o projeto (ex: `cd Documents`).
3.  Execute o seguinte comando para criar a estrutura base:

    ```bash
    npm create vite@latest dev-launcher -- --template react-ts
    ```

4.  Entre na pasta criada:

    ```bash
    cd dev-launcher
    ```

5.  Instale as dependências básicas do React:

    ```bash
    npm install
    ```

---

## 📦 Passo 2: Instalar Bibliotecas Adicionais

Seu projeto usa ícones (`lucide-react`) e estilização (`tailwindcss`). Vamos instalá-los.

1.  No terminal (dentro da pasta `dev-launcher`), execute:

    ```bash
    npm install lucide-react
    ```

    *Nota: O Tailwind CSS já está sendo carregado via CDN no seu arquivo `index.html`, então não precisamos instalá-lo via npm para este caso específico, o que simplifica as coisas.*

---

## 📂 Passo 3: Organizar os Arquivos

Agora vamos colocar o seu código dentro da estrutura que criamos.

1.  Abra a pasta `dev-launcher` no **VS Code**.
2.  Dentro da pasta `src`, apague os arquivos `App.css` e `index.css` (não vamos precisar deles pois usamos Tailwind).
3.  **Crie as pastas necessárias** dentro de `src` para ficar igual à estrutura abaixo:

    ```text
    dev-launcher/
    ├── index.html          <-- (Substitua o conteúdo deste arquivo na raiz)
    ├── src/
    │   ├── components/     <-- (Crie esta pasta)
    │   │   └── ui/         <-- (Crie esta pasta dentro de components)
    │   ├── services/       <-- (Crie esta pasta)
    │   ├── App.tsx         <-- (Substitua o conteúdo deste arquivo)
    │   ├── main.tsx        <-- (Renomeie seu 'index.tsx' para 'main.tsx' ou copie o conteúdo aqui)
    │   ├── types.ts        <-- (Crie este arquivo)
    │   └── constants.tsx   <-- (Crie este arquivo)
    ```

4.  **Copie e Cole o código:**
    *   Pegue o conteúdo de cada arquivo que você gerou e cole nos respectivos arquivos criados acima.
    *   **Atenção no `index.html`:** O arquivo `index.html` fica na raiz do projeto (fora da pasta `src`). Substitua o conteúdo dele pelo seu código HTML.
        *   *Importante:* No seu `index.html`, procure a linha que diz `<div id="root" ...></div>`. Logo abaixo dela, certifique-se de que existe a linha: `<script type="module" src="/src/main.tsx"></script>`. Se no seu código original estava `src="/index.tsx"`, mude para `/src/main.tsx` para seguir o padrão do Vite.
    *   **Atenção no `main.tsx` (antigo index.tsx):** O Vite cria um arquivo chamado `main.tsx` por padrão. Cole o conteúdo do seu `index.tsx` dentro dele.

---

## ▶️ Passo 4: Rodar a Aplicação

Agora que tudo está configurado, vamos rodar!

1.  No terminal (dentro da pasta `dev-launcher`), digite:

    ```bash
    npm run dev
    ```

2.  O terminal vai mostrar algo como:
    ```
      VITE v5.x.x  ready in 250 ms

      ➜  Local:   http://localhost:5173/
      ➜  Network: use --host to expose
    ```

3.  Segure a tecla `Ctrl` e clique no link `http://localhost:5173/` (ou copie e cole no seu navegador).

**Pronto!** Sua aplicação deve estar rodando. 🎉

---

## ❓ Solução de Problemas Comuns

*   **Erro: "npm não é reconhecido..."**:
    *   Você não instalou o Node.js ou precisa reiniciar o computador após instalar.
*   **Tela em branco no navegador**:
    *   Abra o Console do Desenvolvedor (F12) e veja se há erros em vermelho.
    *   Verifique se você copiou todos os arquivos para as pastas corretas (`src/components`, etc).
    *   Verifique se no `index.html` o script está apontando para o arquivo correto (`/src/main.tsx`).
*   **Erro de importação (ex: "Cannot find module...")**:
    *   Certifique-se de que os nomes dos arquivos estão exatos (Maiúsculas e minúsculas importam). `Sidebar.tsx` é diferente de `sidebar.tsx`.

## 💾 Sobre os Dados
Como esta aplicação usa `localStorage` (no arquivo `services/db.ts`), seus dados (projetos, notas) ficarão salvos no navegador. Se você limpar o cache do navegador ou abrir em aba anônima, os dados sumirão.