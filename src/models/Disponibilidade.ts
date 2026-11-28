import mongoose, { Schema, Document, Types } from "mongoose";
import { DiaSemana } from "./enums";

export interface IDisponibilidade extends Document {
  professor: Types.ObjectId;
  disciplina: Types.ObjectId;
  diaSemana: DiaSemana;
  horaInicio: string; // formato HH:mm ex: "14:00"
  horaFim: string;    // formato HH:mm ex: "15:30"
  disponivel: boolean;
}

const DisponibilidadeSchema = new Schema<IDisponibilidade>(
  {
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
    diaSemana: {
      type: String,
      enum: Object.values(DiaSemana),
      required: [true, "Dia da semana obrigatorio"],
    },
    horaInicio: {
      type: String,
      required: [true, "Hora de inicio obrigatoria"],
      trim: true,
    },
    horaFim: {
      type: String,
      required: [true, "Hora de termino obrigatoria"],
      trim: true,
    },
    disponivel: {
      type: Boolean,
      default: true,
    },
  },
  { collection: "disponibilidades" }
);

// evita o professor cadastrar o mesmo horario duplicado
DisponibilidadeSchema.index(
  { professor: 1, diaSemana: 1, horaInicio: 1 },
  { unique: true }
);

export const DisponibilidadeModel = mongoose.model<IDisponibilidade>(
  "Disponibilidade",
  DisponibilidadeSchema
);
