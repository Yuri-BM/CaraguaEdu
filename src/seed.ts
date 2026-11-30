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

  // 1. Disciplinas do Ensino Fundamental
  const [mat, port, cien, hist] = await DisciplinaModel.insertMany([
    { nome: "Matematica", descricao: "Reforco de operacoes basicas, fracoes e raciocinio logico" },
    { nome: "Portugues", descricao: "Leitura, interpretacao de texto, gramatica e redacao" },
    { nome: "Ciencias", descricao: "Ciencias da natureza para Ensino Fundamental" },
    { nome: "Historia", descricao: "Historia geral e do Brasil para Ensino Fundamental" },
  ]);

  // 2. Professores (alinhados ao prototipo da documentacao + professores demo)
  const profRicardo = await ProfessorModel.create({
    nome: "Ricardo Lima",
    cpf: "11122233344",
    email: "ricardo.prof@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 99123-4501",
    dataNascimento: new Date("1988-05-14"),
    sexo: Sexo.MASCULINO,
    formacao: "Licenciado em Matematica pela UNESP",
    biografia: "12 anos de experiencia com Ensino Fundamental II. Foco em raciocinio logico e fracoes.",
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

  const profHelena = await ProfessorModel.create({
    nome: "Helena Duarte",
    cpf: "22233344455",
    email: "helena.prof@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 99765-1102",
    dataNascimento: new Date("1991-11-02"),
    sexo: Sexo.FEMININO,
    formacao: "Licenciatura em Letras - Portugues",
    biografia: "Apoio em leitura, interpretacao de texto e ortografia no bairro Indaia.",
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

  // 3. Horarios disponiveis (alinhados aos prints do prototipo)
  await DisponibilidadeModel.insertMany([
    {
      professor: profRicardo._id,
      disciplina: mat._id,
      diaSemana: DiaSemana.SEGUNDA,
      horaInicio: "10:00",
      horaFim: "11:00",
      disponivel: true,
    },
    {
      professor: profRicardo._id,
      disciplina: mat._id,
      diaSemana: DiaSemana.QUARTA,
      horaInicio: "10:00",
      horaFim: "11:00",
      disponivel: true,
    },
    {
      professor: profRicardo._id,
      disciplina: mat._id,
      diaSemana: DiaSemana.SEXTA,
      horaInicio: "14:00",
      horaFim: "15:00",
      disponivel: true,
    },
    {
      professor: profHelena._id,
      disciplina: port._id,
      diaSemana: DiaSemana.TERCA,
      horaInicio: "09:00",
      horaFim: "10:00",
      disponivel: true,
    },
    {
      professor: profHelena._id,
      disciplina: cien._id,
      diaSemana: DiaSemana.QUINTA,
      horaInicio: "15:00",
      horaFim: "16:30",
      disponivel: true,
    },
    {
      professor: profHelena._id,
      disciplina: hist._id,
      diaSemana: DiaSemana.SEXTA,
      horaInicio: "09:00",
      horaFim: "10:00",
      disponivel: true,
    },
  ]);

  // 4. Responsavel e Aluno ja vinculados para testes imediatos
  const alunoLucas = await AlunoModel.create({
    nome: "Lucas Oliveira",
    cpf: "33344455566",
    email: "lucas.aluno@caraguaedu.com",
    senha: senhaPadrao,
    telefone: "(12) 98811-2233",
    dataNascimento: new Date("2012-03-20"),
    sexo: Sexo.MASCULINO,
    escolaridade: Escolaridade.ANO_9,
    escola: "EMEF Prof. Luiz Silvar do Prado",
    dificuldadesAprendizagem: "Fracoes, equacoes do 1o grau e interpretacao de problemas.",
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
  console.log(" - Responsavel: maria.resp@caraguaedu.com (CPF: 44455566677)");
  console.log(" - Professor 1: ricardo.prof@caraguaedu.com (CPF: 11122233344)");
  console.log(" - Professor 2: helena.prof@caraguaedu.com (CPF: 22233344455)");
  console.log(" - Aluno:       lucas.aluno@caraguaedu.com (CPF: 33344455566)");

  await mongoose.disconnect();
}

popularBanco().catch((err) => {
  console.error("Erro ao rodar seed:", err);
  process.exit(1);
});
