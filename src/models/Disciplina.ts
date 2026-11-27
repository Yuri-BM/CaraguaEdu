import mongoose, { Schema, Document } from "mongoose";

export interface IDisciplina extends Document {
  nome: string;
  descricao?: string;
}

const DisciplinaSchema = new Schema<IDisciplina>(
  {
    nome: {
      type: String,
      required: [true, "Nome da disciplina obrigatorio"],
      unique: true,
      trim: true,
    },
    descricao: { type: String, trim: true, default: "" },
  },
  { collection: "disciplinas" }
);

export const DisciplinaModel = mongoose.model<IDisciplina>("Disciplina", DisciplinaSchema);
