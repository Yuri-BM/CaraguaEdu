import {
  AlunoModel,
  IUsuario,
  ProfessorModel,
  ResponsavelModel,
  UsuarioModel,
} from "../models/Usuario";
import { PerfilUsuario } from "../models/enums";

const SELECT_FILHOS =
  "nome cpf email escolaridade escola dificuldadesAprendizagem dataNascimento sexo";

export class UsuarioDAO {
  async criar(perfil: PerfilUsuario, dados: any): Promise<IUsuario> {
    if (perfil === PerfilUsuario.ALUNO) {
      return AlunoModel.create(dados);
    }
    if (perfil === PerfilUsuario.PROFESSOR) {
      return ProfessorModel.create(dados);
    }
    return ResponsavelModel.create(dados);
  }

  async listarTodos(perfil?: string): Promise<IUsuario[]> {
    const filtro: any = {};
    if (perfil) {
      filtro.perfil = perfil;
    }
    return UsuarioModel.find(filtro).populate({
      path: "filhos",
      select: SELECT_FILHOS,
      strictPopulate: false,
    });
  }

  async buscarPorId(id: string): Promise<IUsuario | null> {
    return UsuarioModel.findById(id)
      .populate({ path: "filhos", select: SELECT_FILHOS, strictPopulate: false })
      .populate({ path: "disciplinas", select: "nome descricao", strictPopulate: false })
      .populate({ path: "responsavel", select: "nome email telefone", strictPopulate: false });
  }

  async buscarPorIdComSenha(id: string): Promise<IUsuario | null> {
    return UsuarioModel.findById(id).select("+senha");
  }

  async buscarParaLogin(identificador: string): Promise<IUsuario | null> {
    const limpo = identificador.trim();
    const apenasDigitos = limpo.replace(/\D/g, "");
    const criterios: any[] = [{ email: limpo.toLowerCase() }, { cpf: limpo }];

    if (apenasDigitos.length === 11) {
      const cpfFormatado = apenasDigitos.replace(
        /(\d{3})(\d{3})(\d{3})(\d{2})/,
        "$1.$2.$3-$4"
      );
      criterios.push({ cpf: apenasDigitos }, { cpf: cpfFormatado });
    }

    return UsuarioModel.findOne({ $or: criterios }).select("+senha");
  }

  async atualizar(id: string, dados: any): Promise<IUsuario | null> {
    return UsuarioModel.findByIdAndUpdate(id, dados, {
      new: true,
      runValidators: true,
    })
      .populate({ path: "filhos", select: SELECT_FILHOS, strictPopulate: false })
      .populate({ path: "disciplinas", select: "nome descricao", strictPopulate: false })
      .populate({ path: "responsavel", select: "nome email telefone", strictPopulate: false });
  }

  async remover(id: string): Promise<IUsuario | null> {
    return UsuarioModel.findByIdAndDelete(id);
  }

  async vincularFilho(responsavelId: string, alunoId: string): Promise<void> {
    await ResponsavelModel.findByIdAndUpdate(responsavelId, {
      $addToSet: { filhos: alunoId },
    });
    await AlunoModel.findByIdAndUpdate(alunoId, {
      responsavel: responsavelId,
    });
  }

  async desvincularFilho(responsavelId: string, alunoId: string): Promise<void> {
    await ResponsavelModel.findByIdAndUpdate(responsavelId, {
      $pull: { filhos: alunoId },
    });
    await AlunoModel.findByIdAndUpdate(alunoId, {
      $unset: { responsavel: "" },
    });
  }
}
