# Caraguá Edu — MVP v3 Full-Stack (CARPRC2 / IFSP Caraguatatuba)

Plataforma digital voltada à conexão entre estudantes do Ensino Fundamental de Caraguatatuba, seus responsáveis e professores disponíveis para reforço escolar.

## Novidades da versão v3

* **Interface web responsiva mobile-first (`public/index.html`):** redesenhada com base na identidade visual e no fluxo das telas do protótipo no Figma (tema neutro de alto contraste em `#1a1d22`, `#f3f3f5` e `#ffffff`).
* **Adaptação automática para qualquer dispositivo:**
  * **Celular (`< 768px`):** navegação por barra inferior fixa (estilo app mobile), cards em coluna única e modais em formato *bottom sheet*.
  * **Tablet (`768px – 1023px`):** formulários e listagens em grade de 2 colunas com modais centralizados.
  * **Desktop (`>= 1024px`):** barra lateral fixa à esquerda (*sidebar*), cabeçalho limpo e grade responsiva de até 3 colunas.
* **Fluxo completo integrado ao back-end real (Node.js + Express + MongoDB + JWT):**
  * Login por e-mail/CPF + cadastro de Responsável ou Professor com consulta automática ao **ViaCEP**.
  * Home personalizada por perfil (Responsável, Professor ou Aluno) com indicadores reais.
  * Modal **Vincular filho** (alinhado à Tela 4) e modal **Perfil do Professor** com seleção de horário e criação real de contrato pedagógico (alinhado à Tela 6).
  * Gerenciamento completo de perfil (`/perfil`): edição de dados, alteração de senha, exclusão de conta, gestão de filhos e agenda de horários do professor.

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie o arquivo `.env` a partir do `.env.example` e configure sua `MONGODB_URI` (local ou MongoDB Atlas):
   ```bash
   cp .env.example .env
   ```

3. Popule o banco de dados:
   ```bash
   npm run seed
   ```

4. Inicie o servidor:
   ```bash
   npm run dev
   ```

5. Acesse `http://localhost:3000` (no computador ou pelo celular na mesma rede).

## Contas de demonstração (senha: `123456`)

* **Responsável:** `maria.resp@caraguaedu.com`
* **Professor (Matemática):** `ricardo.prof@caraguaedu.com`
* **Professora (Português/Ciências/História):** `helena.prof@caraguaedu.com`
* **Aluno:** `lucas.aluno@caraguaedu.com`
