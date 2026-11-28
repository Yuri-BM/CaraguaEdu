import mongoose, { Schema, Document, Types } from "mongoose";
import { StatusContrato } from "./enums";

export interface IContrato extends Document {
  responsavel: Types.ObjectId;
  aluno: Types.ObjectId;
  professor: Types.ObjectId;
  disciplina: Types.ObjectId;
  disponibilidade: Types.ObjectId;
  status: StatusContrato;
  observacoes?: string;
  dataInicio: Date;
  dataEncerramento?: Date;
}

const ContratoSchema = new Schema<IContrato>(
  {
    responsavel: {
      type: Schema.Types.ObjectId,
      ref: "Usuario",
      required: [true, "Responsavel obrigatorio"],
    },
    aluno: {
      type: Schema.Types.ObjectId,
      ref: "Usuario",
      required: [true, "Aluno obrigatorio"],
    },
    professor: {
      type: Schema.Types.ObjectId,
      ref: "Usuario",
      required: [true, "Professor obrigatorio"],
    },
    disciplina: {
      type: Schema.Types.ObjectId,
      ref: "Disciplina",
      required: [true, "Disciplina obrigatoria"],
    },
    disponibilidade: {
      type: Schema.Types.ObjectId,
      ref: "Disponibilidade",
      required: [true, "Horario disponivel obrigatorio"],
    },
    status: {
      type: String,
      enum: Object.values(StatusContrato),
      default: StatusContrato.ATIVO,
    },
    observacoes: { type: String, trim: true, default: "" },
    dataInicio: { type: Date, default: Date.now },
    dataEncerramento: { type: Date },
  },
  { collection: "contratos" }
);

export const ContratoModel = mongoose.model<IContrato>("Contrato", ContratoSchema);
