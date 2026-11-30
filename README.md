# Caraguá Edu — MVP v2 (CARPRC2 / IFSP Caraguatatuba)

Plataforma digital voltada à conexão entre estudantes do Ensino Fundamental de Caraguatatuba, seus responsáveis e professores disponíveis para reforço escolar.

## Novidades do MVP v2

* **Cadastro completo com auto-login (`POST /auth/register`):** suporte aos perfis `ResponsavelAluno`, `Professor` e `Aluno`, com preenchimento automático de endereço via **ViaCEP** na interface web.
* **Gerenciamento de Perfil (`/perfil`):** visualização e edição de dados pessoais, endereço e campos específicos de cada perfil (`formacao`/`biografia` para Professor; `escolaridade`/`escola`/`dificuldadesAprendizagem` para Aluno), alteração segura de senha (`PATCH /perfil/senha`) e exclusão da conta (`DELETE /perfil`).
* **Cadastro e vínculo de filhos em 1 passo (`POST /perfil/filhos` e `DELETE /perfil/filhos/:alunoId`):** alinhado à Tela 4 do protótipo no Figma.
* **Gestão de horários do professor (`GET /professores/minhas-disponibilidades` e `DELETE /professores/disponibilidades/:id`):** professores podem adicionar e remover horários livres direto pela aba **Meu Perfil**.
* **Interface web completa (`public/index.html`):** 4 abas navegáveis (**Acesso & Cadastro**, **Meu Perfil**, **Professores** e **Contratos**).

## Tecnologias

* Node.js (LTS) + TypeScript
* Express
* MongoDB (local ou MongoDB Atlas) + Mongoose (discriminators para herança de `Usuario`)
* JWT (`jsonwebtoken`) + `bcryptjs`
* `dotenv`, `cors`, `tsx` e API pública ViaCEP

## Como executar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie o arquivo `.env` a partir do `.env.example` e configure sua `MONGODB_URI` (local ou MongoDB Atlas):
   ```bash
   cp .env.example .env
   ```

3. Popule o banco com os dados iniciais (alinhados ao protótipo):
   ```bash
   npm run seed
   ```

4. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```

5. Acesse no navegador: `http://localhost:3000`

## Credenciais de teste (após `npm run seed`)

Senha padrão para todas as contas de demonstração: **`123456`**

* **Responsável:** `maria.resp@caraguaedu.com` (CPF: `44455566677`)
* **Professor (Matemática):** `ricardo.prof@caraguaedu.com` (CPF: `11122233344`)
* **Professora (Português/Ciências/História):** `helena.prof@caraguaedu.com` (CPF: `22233344455`)
* **Aluno:** `lucas.aluno@caraguaedu.com` (CPF: `33344455566`)

## Principais Endpoints

| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Público | Verificação de status da API |
| `POST` | `/auth/register` | Público | Cadastro de conta com retorno de token JWT |
| `POST` | `/auth/login` | Público | Login por e-mail ou CPF |
| `GET` | `/perfil` | JWT | Retorna perfil completo do usuário logado |
| `PUT` | `/perfil` | JWT | Atualiza dados pessoais, endereço e campos do perfil |
| `PATCH` | `/perfil/senha` | JWT | Altera senha validando a senha atual |
| `DELETE` | `/perfil` | JWT | Exclui a conta (bloqueado se houver contrato ativo) |
| `POST` | `/perfil/filhos` | Responsável | Cadastra e vincula um filho (ou vincula por `alunoId`) |
| `DELETE` | `/perfil/filhos/:alunoId` | Responsável | Desvincula filho do responsável |
| `GET` | `/professores` | Público | Lista professores disponíveis (filtros: `disciplina`, `diaSemana`) |
| `GET` | `/professores/minhas-disponibilidades` | Professor | Lista horários cadastrados do professor logado |
| `POST` | `/professores/disponibilidades` | Professor | Cadastra novo horário livre |
| `DELETE` | `/professores/disponibilidades/:id` | Professor | Remove horário livre não contratado |
| `POST` | `/contratos` | Responsável | Cria contrato pedagógico com bloqueio de conflito |
| `GET` | `/contratos` | JWT | Lista contratos do usuário autenticado |
| `PATCH` | `/contratos/:id` | JWT | Atualiza status do contrato (`ENCERRADO`/`CANCELADO`) |
