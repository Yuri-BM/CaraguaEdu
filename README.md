# Caraguá Edu — MVP (CARPRC2)

Projeto acadêmico desenvolvido para a disciplina **CARPRC2** (IFSP – Câmpus Caraguatatuba) com o objetivo de conectar alunos do Ensino Fundamental com dificuldades de aprendizagem, seus responsáveis e professores disponíveis para reforço escolar no município.

**Integrantes:**
- Gilliard Willian de Oliveira
- Rafael Aguiar da Silva
- Yúri Barbosa Murakami

---

## Escopo do MVP entregue

Para entregar um protótipo funcional dentro do prazo da disciplina, esta versão implementa o núcleo do sistema:
- **Gerenciamento de usuários e autenticação:** cadastro (perfis `Aluno`, `ResponsavelAluno` e `Professor`), vínculo de filhos ao responsável, hash de senhas com `bcryptjs` e login via `JWT`.
- **Busca de professores disponíveis:** cadastro de disciplinas e horários livres e consulta com filtro por disciplina e dia da semana.
- **Gerenciamento de contratos pedagógicos:** criação, listagem e encerramento de contratos entre responsável, aluno e horário do professor, bloqueando conflitos de agenda.

> Módulos como moderação administrativa, fórum, acompanhamento pedagógico detalhado, classificações e gateway de pagamento (freemium) fazem parte da modelagem UML e ficam previstos para etapas futuras.

---

## Tecnologias utilizadas

- **Node.js** + **TypeScript**
- **Express** (API REST)
- **MongoDB** + **Mongoose** (modelagem NoSQL com discriminadores e validação nos schemas)
- **jsonwebtoken (JWT)** e **bcryptjs**
- **cors**, **dotenv** e **tsx**

---

## Estrutura de pastas

```text
src/
 ├── config/         # Conexao com o MongoDB
 ├── controllers/    # Regras de negocio (Auth, Usuario, Professor, Contrato)
 ├── dao/            # Acesso e persistencia no MongoDB via Mongoose
 ├── middlewares/    # Verificacao de token JWT e permissoes por perfil
 ├── models/         # Enums, interfaces e schemas do Mongoose
 ├── routes/         # Rotas REST do Express
 ├── seed.ts         # Script para popular dados iniciais de teste
 └── server.ts       # Inicializacao do servidor
public/
 └── index.html      # Tela web simples para demonstracao rapida do MVP
```

---

## Como rodar no VS Code

1. Certifique-se de ter **Node.js (v18+)** e **MongoDB** rodando localmente (ou uma string de conexão do **MongoDB Atlas**).
2. Abra a pasta do projeto no VS Code e instale as dependências:
   ```bash
   npm install
   ```
3. Crie o arquivo `.env` a partir do modelo:
   ```bash
   cp .env.example .env
   ```
   *(No Windows PowerShell: `Copy-Item .env.example .env`)*
4. (Opcional, recomendado para demonstração) Popule o banco com usuários, disciplinas e horários de exemplo:
   ```bash
   npm run seed
   ```
5. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```
6. Acesse `http://localhost:3000` no navegador para usar a tela de demonstração ou teste os endpoints usando o arquivo `requests.http` (extensão **REST Client** no VS Code) ou importando `CaraguaEdu.postman_collection.json` no Postman/Insomnia.

---

## Principais endpoints

| Método | Rota | Descrição | Auth |
| :--- | :--- | :--- | :---: |
| `POST` | `/usuarios` | Cadastra usuário (`Aluno`, `ResponsavelAluno`, `Professor`) | Não |
| `POST` | `/auth/login` | Realiza login com CPF/e-mail e senha, retornando JWT | Não |
| `GET` | `/auth/me` | Retorna os dados do usuário autenticado | JWT |
| `POST` | `/usuarios/filhos` | Vincula um aluno ao responsável autenticado | JWT (Responsável) |
| `GET` | `/professores` | Lista professores com horários disponíveis (`?disciplina=&diaSemana=`) | Não |
| `POST` | `/professores/disponibilidades` | Cadastra novo horário livre para o professor | JWT (Professor) |
| `POST` | `/contratos` | Cria contrato pedagógico e reserva o horário | JWT (Responsável) |
| `GET` | `/contratos` | Lista os contratos do usuário autenticado | JWT |
| `PATCH` | `/contratos/:id` | Atualiza status (`ENCERRADO`/`CANCELADO`) e libera o horário | JWT |
