import {
  AlunoModel,
  IUsuario,
  ProfessorModel,
  ResponsavelModel,
  UsuarioModel,
} from "../models/Usuario";
import { PerfilUsuario } from "../models/enums";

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
      select: "nome email escolaridade escola",
      strictPopulate: false,
    });
  }

  async buscarPorId(id: string): Promise<IUsuario | null> {
    return UsuarioModel.findById(id)
      .populate({ path: "filhos", select: "nome cpf email escolaridade escola", strictPopulate: false })
      .populate({ path: "disciplinas", select: "nome descricao", strictPopulate: false });
  }

  async buscarParaLogin(identificador: string): Promise<IUsuario | null> {
    // permite entrar com email ou cpf
    const limpo = identificador.trim();
    return UsuarioModel.findOne({
      $or: [{ email: limpo.toLowerCase() }, { cpf: limpo }],
    }).select("+senha");
  }

  async atualizar(id: string, dados: any): Promise<IUsuario | null> {
    return UsuarioModel.findByIdAndUpdate(id, dados, {
      new: true,
      runValidators: true,
    });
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
}
