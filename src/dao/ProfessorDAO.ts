import { DisciplinaModel, IDisciplina } from "../models/Disciplina";
import { DisponibilidadeModel, IDisponibilidade } from "../models/Disponibilidade";
import { ProfessorModel } from "../models/Usuario";

export class ProfessorDAO {
  async criarDisciplina(nome: string, descricao?: string): Promise<IDisciplina> {
    return DisciplinaModel.create({ nome, descricao });
  }

  async listarDisciplinas(): Promise<IDisciplina[]> {
    return DisciplinaModel.find().sort({ nome: 1 });
  }

  async buscarDisciplinaPorNome(nome: string): Promise<IDisciplina | null> {
    return DisciplinaModel.findOne({
      nome: { $regex: new RegExp(nome, "i") },
    });
  }

  async adicionarDisponibilidade(dados: any): Promise<IDisponibilidade> {
    const disp = await DisponibilidadeModel.create(dados);

    // garante que a disciplina tambem fique associada ao professor
    await ProfessorModel.findByIdAndUpdate(dados.professor, {
      $addToSet: { disciplinas: dados.disciplina },
    });

    return disp;
  }

  async listarDisponibilidadesDoProfessor(professorId: string) {
    return DisponibilidadeModel.find({ professor: professorId })
      .populate("disciplina", "nome descricao")
      .sort({ diaSemana: 1, horaInicio: 1 });
  }

  async removerDisponibilidade(
    id: string,
    professorId: string
  ): Promise<IDisponibilidade | null> {
    return DisponibilidadeModel.findOneAndDelete({
      _id: id,
      professor: professorId,
      disponivel: true,
    });
  }

  async buscarDisponibilidadesLivres(filtros: {
    disciplinaId?: string;
    diaSemana?: string;
    professorId?: string;
  }) {
    const query: any = { disponivel: true };

    if (filtros.disciplinaId) {
      query.disciplina = filtros.disciplinaId;
    }
    if (filtros.diaSemana) {
      query.diaSemana = filtros.diaSemana.toUpperCase();
    }
    if (filtros.professorId) {
      query.professor = filtros.professorId;
    }

    return DisponibilidadeModel.find(query)
      .populate("professor", "nome email telefone formacao biografia voluntario endereco")
      .populate("disciplina", "nome descricao")
      .sort({ diaSemana: 1, horaInicio: 1 });
  }

  async buscarDisponibilidadePorId(id: string): Promise<IDisponibilidade | null> {
    return DisponibilidadeModel.findById(id)
      .populate("professor", "nome email")
      .populate("disciplina", "nome");
  }

  async atualizarStatusDisponibilidade(id: string, disponivel: boolean): Promise<void> {
    await DisponibilidadeModel.findByIdAndUpdate(id, { disponivel });
  }
}
