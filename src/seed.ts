import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { conectarBanco } from "./config/database";
import {
  AlunoModel,
  ProfessorModel,
  ResponsavelModel,
  UsuarioModel,
} from "./models/Usuario";
import { DisciplinaModel } from "./models/Disciplina";
import { DisponibilidadeModel } from "./models/Disponibilidade";
import { ContratoModel } from "./models/Contrato";
import { DiaSemana, Escolaridade, Sexo } from "./models/enums";

dotenv.config();

async function popularBanco() {
  await conectarBanco();

  console.log("Limpando colecoes antigas...");
  await Promise.all([
    ContratoModel.deleteMany({}),
    DisponibilidadeModel.deleteMany({}),
    DisciplinaModel.deleteMany({}),
    UsuarioModel.deleteMany({}),
  ]);

  const senhaPadrao = await bcrypt.hash("123456", 10);

  // 1. Disciplinas basicas do Ensino Fundamental
  const [mat, port, cien] = await DisciplinaModel.insertMany([
    { nome: "Matematica", descricao: "Reforco de operacoes basicas, fracoes e algebra" },
    { nome: "Lingua Portuguesa", descricao: "Leitura, interpretacao de texto e gramatica" },
    { nome: "Ciencias", descricao: "Ciencias da natureza para Ensino Fundamental" },
  ]);

  // 2. Professores voluntarios em Caraguatatuba
  const profAna = await ProfessorModel.create({
    nome: "Ana Paula Mendes",
    cpf: "11122233344",
    email: "ana.prof@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 99123-4501",
    dataNascimento: new Date("1990-05-14"),
    sexo: Sexo.FEMININO,
    formacao: "Licenciatura em Matematica - IFSP",
    biografia: "Professora voluntaria de reforco para alunos do 5o ao 9o ano.",
    voluntario: true,
    disciplinas: [mat._id],
    endereco: {
      cep: "11660-000",
      logradouro: "Av. Frei Pacifico Wagner",
      numero: "420",
      bairro: "Centro",
      cidade: "Caraguatatuba",
      estado: "SP",
    },
  });

  const profCarlos = await ProfessorModel.create({
    nome: "Carlos Eduardo Souza",
    cpf: "22233344455",
    email: "carlos.prof@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 99765-1102",
    dataNascimento: new Date("1986-11-02"),
    sexo: Sexo.MASCULINO,
    formacao: "Letras - Portugues",
    biografia: "Apoio em leitura, redacao e ortografia no bairro Indaia.",
    voluntario: true,
    disciplinas: [port._id, cien._id],
    endereco: {
      cep: "11665-071",
      logradouro: "Av. Bahia",
      numero: "1739",
      bairro: "Indaia",
      cidade: "Caraguatatuba",
      estado: "SP",
    },
  });

  // 3. Horarios disponiveis
  await DisponibilidadeModel.insertMany([
    {
      professor: profAna._id,
      disciplina: mat._id,
      diaSemana: DiaSemana.TERCA,
      horaInicio: "14:00",
      horaFim: "15:30",
      disponivel: true,
    },
    {
      professor: profAna._id,
      disciplina: mat._id,
      diaSemana: DiaSemana.QUINTA,
      horaInicio: "16:00",
      horaFim: "17:30",
      disponivel: true,
    },
    {
      professor: profCarlos._id,
      disciplina: port._id,
      diaSemana: DiaSemana.SEGUNDA,
      horaInicio: "09:00",
      horaFim: "10:30",
      disponivel: true,
    },
    {
      professor: profCarlos._id,
      disciplina: cien._id,
      diaSemana: DiaSemana.QUARTA,
      horaInicio: "15:00",
      horaFim: "16:30",
      disponivel: true,
    },
  ]);

  // 4. Responsavel e Aluno de teste ja vinculados
  const alunoLucas = await AlunoModel.create({
    nome: "Lucas Oliveira",
    cpf: "33344455566",
    email: "lucas.aluno@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 98811-2233",
    dataNascimento: new Date("2014-03-20"),
    sexo: Sexo.MASCULINO,
    escolaridade: Escolaridade.FUNDAMENTAL_2,
    escola: "EMEF Prof. Luiz Silvar do Prado",
    endereco: {
      cep: "11673-000",
      logradouro: "Rua das Palmeiras",
      numero: "88",
      bairro: "Martim de Sa",
      cidade: "Caraguatatuba",
      estado: "SP",
    },
  });

  const respMaria = await ResponsavelModel.create({
    nome: "Maria Fernanda Oliveira",
    cpf: "44455566677",
    email: "maria.resp@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 98811-2200",
    dataNascimento: new Date("1985-08-10"),
    sexo: Sexo.FEMININO,
    filhos: [alunoLucas._id],
    endereco: {
      cep: "11673-000",
      logradouro: "Rua das Palmeiras",
      numero: "88",
      bairro: "Martim de Sa",
      cidade: "Caraguatatuba",
      estado: "SP",
    },
  });

  alunoLucas.responsavel = respMaria._id as any;
  await alunoLucas.save();

  console.log("Seed finalizado com sucesso!");
  console.log("Credenciais de teste (senha para todos: 123456):");
  console.log(" - Responsavel: maria.resp@caraguaedu.com");
  console.log(" - Professor 1: ana.prof@caraguaedu.com");
  console.log(" - Professor 2: carlos.prof@caraguaedu.com");
  console.log(" - Aluno:       lucas.aluno@caraguaedu.com");

  await mongoose.disconnect();
}

popularBanco().catch((err) => {
  console.error("Erro ao rodar seed:", err);
  process.exit(1);
});
