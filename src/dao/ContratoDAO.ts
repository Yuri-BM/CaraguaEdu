import { ContratoModel, IContrato } from "../models/Contrato";
import { StatusContrato } from "../models/enums";

export class ContratoDAO {
  async criar(dados: any): Promise<IContrato> {
    return ContratoModel.create(dados);
  }

  async buscarAtivoPorDisponibilidade(disponibilidadeId: string): Promise<IContrato | null> {
    return ContratoModel.findOne({
      disponibilidade: disponibilidadeId,
      status: StatusContrato.ATIVO,
    });
  }

  async buscarPorId(id: string): Promise<IContrato | null> {
    return ContratoModel.findById(id)
      .populate("responsavel", "nome email telefone")
      .populate("aluno", "nome escolaridade escola")
      .populate("professor", "nome email telefone formacao")
      .populate("disciplina", "nome")
      .populate("disponibilidade", "diaSemana horaInicio horaFim disponivel");
  }

  async listarPorUsuario(usuarioId: string, perfil: string): Promise<IContrato[]> {
    const filtro: any = {};

    if (perfil === "ResponsavelAluno") {
      filtro.responsavel = usuarioId;
    } else if (perfil === "Professor") {
      filtro.professor = usuarioId;
    } else {
      filtro.aluno = usuarioId;
    }

    return ContratoModel.find(filtro)
      .populate("responsavel", "nome email telefone")
      .populate("aluno", "nome escolaridade escola")
      .populate("professor", "nome email formacao")
      .populate("disciplina", "nome")
      .populate("disponibilidade", "diaSemana horaInicio horaFim")
      .sort({ dataInicio: -1 });
  }

  async atualizarStatus(id: string, status: StatusContrato): Promise<IContrato | null> {
    const update: any = { status };
    if (status === StatusContrato.ENCERRADO || status === StatusContrato.CANCELADO) {
      update.dataEncerramento = new Date();
    }

    return ContratoModel.findByIdAndUpdate(id, update, { new: true })
      .populate("aluno", "nome")
      .populate("professor", "nome")
      .populate("disciplina", "nome")
      .populate("disponibilidade", "diaSemana horaInicio horaFim");
  }
}
