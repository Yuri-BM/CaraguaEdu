import mongoose, { Schema, Document, Types } from "mongoose";
import { Escolaridade, PerfilUsuario, Sexo } from "./enums";

export interface IEndereco {
  cep: string;
  logradouro?: string;
  numero: string;
  complemento?: string;
  bairro?: string;
  cidade: string;
  estado: string;
}

export interface IUsuario extends Document {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  telefone: string;
  dataNascimento: Date;
  sexo?: Sexo;
  endereco: IEndereco;
  perfil: PerfilUsuario;
  ativo: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface IAluno extends IUsuario {
  escolaridade: Escolaridade;
  escola?: string;
  dificuldadesAprendizagem?: string;
  responsavel?: Types.ObjectId;
}

export interface IResponsavelAluno extends IUsuario {
  filhos: Types.ObjectId[];
}

export interface IProfessor extends IUsuario {
  formacao?: string;
  biografia?: string;
  voluntario: boolean;
  disciplinas: Types.ObjectId[];
}

const EnderecoSchema = new Schema<IEndereco>(
  {
    cep: { type: String, required: [true, "CEP obrigatorio"], trim: true },
    logradouro: { type: String, trim: true, default: "" },
    numero: { type: String, required: [true, "Numero do endereco obrigatorio"], trim: true },
    complemento: { type: String, trim: true, default: "" },
    bairro: { type: String, trim: true, default: "" },
    cidade: { type: String, default: "Caraguatatuba", trim: true },
    estado: { type: String, default: "SP", trim: true },
  },
  { _id: false }
);

const UsuarioSchema = new Schema<IUsuario>(
  {
    nome: { type: String, required: [true, "Nome e obrigatorio"], trim: true },
    cpf: {
      type: String,
      required: [true, "CPF e obrigatorio"],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email e obrigatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    senha: {
      type: String,
      required: [true, "Senha e obrigatoria"],
      minlength: [6, "A senha deve ter no minimo 6 caracteres"],
      select: false,
    },
    telefone: { type: String, required: [true, "Telefone e obrigatorio"], trim: true },
    dataNascimento: { type: Date, required: [true, "Data de nascimento e obrigatoria"] },
    sexo: {
      type: String,
      enum: Object.values(Sexo),
      default: Sexo.OUTRO,
    },
    endereco: { type: EnderecoSchema, required: true },
    ativo: { type: Boolean, default: true },
  },
  {
    discriminatorKey: "perfil",
    collection: "usuarios",
    timestamps: { createdAt: "criadoEm", updatedAt: "atualizadoEm" },
  }
);

export const UsuarioModel = mongoose.model<IUsuario>("Usuario", UsuarioSchema);

// Subclasses usando discriminator do Mongoose (heranca do diagrama UML)
export const AlunoModel = UsuarioModel.discriminator<IAluno>(
  PerfilUsuario.ALUNO,
  new Schema<IAluno>({
    escolaridade: {
      type: String,
      enum: Object.values(Escolaridade),
      default: Escolaridade.ANO_6,
    },
    escola: { type: String, trim: true, default: "" },
    dificuldadesAprendizagem: { type: String, trim: true, default: "" },
    responsavel: { type: Schema.Types.ObjectId, ref: "Usuario" },
  })
);

export const ResponsavelModel = UsuarioModel.discriminator<IResponsavelAluno>(
  PerfilUsuario.RESPONSAVEL,
  new Schema<IResponsavelAluno>({
    filhos: [{ type: Schema.Types.ObjectId, ref: "Usuario" }],
  })
);

export const ProfessorModel = UsuarioModel.discriminator<IProfessor>(
  PerfilUsuario.PROFESSOR,
  new Schema<IProfessor>({
    formacao: { type: String, trim: true, default: "" },
    biografia: { type: String, trim: true, default: "" },
    voluntario: { type: Boolean, default: true },
    disciplinas: [{ type: Schema.Types.ObjectId, ref: "Disciplina" }],
  })
);
