import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { UsuarioDAO } from "../dao/UsuarioDAO";
import { ContratoDAO } from "../dao/ContratoDAO";
import { ProfessorDAO } from "../dao/ProfessorDAO";
import { Escolaridade, PerfilUsuario, Sexo, StatusContrato } from "../models/enums";

const usuarioDAO = new UsuarioDAO();
const contratoDAO = new ContratoDAO();
const professorDAO = new ProfessorDAO();

export class PerfilController {
  async obterMeuPerfil(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const usuario = await usuarioDAO.buscarPorId(req.usuario.id);
      if (!usuario) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }

      const resposta: any = usuario.toObject();
      if (usuario.perfil === PerfilUsuario.PROFESSOR) {
        resposta.disponibilidades = await professorDAO.listarDisponibilidadesDoProfessor(
          req.usuario.id
        );
      }

      res.status(200).json(resposta);
    } catch (err) {
      console.error("Erro ao obter perfil:", err);
      res.status(500).json({ erro: "Erro ao carregar perfil." });
    }
  }

  async atualizarMeuPerfil(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const camposPermitidos = [
        "nome",
        "email",
        "telefone",
        "dataNascimento",
        "sexo",
        "endereco",
        "formacao",
        "biografia",
        "voluntario",
        "escolaridade",
        "escola",
        "dificuldadesAprendizagem",
      ];

      const atualizacao: Record<string, any> = {};
      for (const campo of camposPermitidos) {
        if (req.body[campo] !== undefined) {
          atualizacao[campo] = req.body[campo];
        }
      }

      const atualizado = await usuarioDAO.atualizar(req.usuario.id, atualizacao);
      if (!atualizado) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }

      res.status(200).json({
        mensagem: "Perfil atualizado com sucesso.",
        usuario: atualizado,
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        res.status(409).json({ erro: "Este e-mail ou CPF ja esta em uso." });
        return;
      }
      if (err?.name === "ValidationError") {
        const detalhes = Object.values(err.errors).map((e: any) => e.message);
        res.status(400).json({ erro: "Dados invalidos ao atualizar perfil.", detalhes });
        return;
      }
      console.error("Erro ao atualizar perfil:", err);
      res.status(400).json({ erro: "Erro ao atualizar perfil." });
    }
  }

  async alterarSenha(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const { senhaAtual, novaSenha } = req.body;
      if (!senhaAtual || !novaSenha) {
        res.status(400).json({ erro: "Informe a senha atual e a nova senha." });
        return;
      }

      if (String(novaSenha).length < 6) {
        res.status(400).json({ erro: "A nova senha deve ter no minimo 6 caracteres." });
        return;
      }

      const usuario = await usuarioDAO.buscarPorIdComSenha(req.usuario.id);
      if (!usuario) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }

      const confere = await bcrypt.compare(senhaAtual, usuario.senha);
      if (!confere) {
        res.status(401).json({ erro: "Senha atual incorreta." });
        return;
      }

      const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
      await usuarioDAO.atualizar(req.usuario.id, { senha: novaSenhaHash });

      res.status(200).json({ mensagem: "Senha alterada com sucesso." });
    } catch (err) {
      console.error("Erro ao alterar senha:", err);
      res.status(500).json({ erro: "Erro ao alterar senha." });
    }
  }

  async cadastrarEVincularFilho(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      // Fluxo 1: vincular aluno ja existente por ID
      if (req.body.alunoId) {
        const aluno = await usuarioDAO.buscarPorId(req.body.alunoId);
        if (!aluno || aluno.perfil !== PerfilUsuario.ALUNO) {
          res.status(404).json({ erro: "Aluno nao encontrado." });
          return;
        }
        await usuarioDAO.vincularFilho(req.usuario.id, req.body.alunoId);
        const responsavel = await usuarioDAO.buscarPorId(req.usuario.id);
        res.status(200).json({
          mensagem: "Aluno vinculado com sucesso.",
          responsavel,
        });
        return;
      }

      // Fluxo 2 (Tela 4 do prototipo): cadastrar e vincular filho em uma etapa
      const responsavel: any = await usuarioDAO.buscarPorId(req.usuario.id);
      if (!responsavel) {
        res.status(404).json({ erro: "Responsavel nao encontrado." });
        return;
      }

      const cpfLimpo = String(req.body.cpf || "").replace(/\D/g, "");
      if (!req.body.nome || cpfLimpo.length !== 11 || !req.body.dataNascimento) {
        res.status(400).json({
          erro: "Informe nome, CPF (11 digitos) e data de nascimento do aluno.",
        });
        return;
      }

      const emailAluno =
        req.body.email?.trim() || `aluno.${cpfLimpo}@caraguaedu.local`;
      const senhaInicial = req.body.senha || "123456";
      const senhaHash = await bcrypt.hash(senhaInicial, 10);

      const novoAluno = await usuarioDAO.criar(PerfilUsuario.ALUNO, {
        nome: req.body.nome,
        cpf: cpfLimpo,
        email: emailAluno,
        senha: senhaHash,
        telefone: req.body.telefone || responsavel.telefone,
        dataNascimento: req.body.dataNascimento,
        sexo: req.body.sexo || Sexo.OUTRO,
        escolaridade: req.body.escolaridade || Escolaridade.ANO_6,
        escola: req.body.escola || "",
        dificuldadesAprendizagem: req.body.dificuldadesAprendizagem || "",
        endereco: req.body.endereco || responsavel.endereco,
        responsavel: responsavel._id,
      });

      await usuarioDAO.vincularFilho(req.usuario.id, String(novoAluno._id));
      const responsavelAtualizado = await usuarioDAO.buscarPorId(req.usuario.id);

      const alunoResposta: any = novoAluno.toObject();
      delete alunoResposta.senha;

      res.status(201).json({
        mensagem: "Filho cadastrado e vinculado com sucesso.",
        aluno: alunoResposta,
        responsavel: responsavelAtualizado,
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        res.status(409).json({
          erro: "Ja existe um aluno cadastrado com este CPF ou e-mail.",
        });
        return;
      }
      if (err?.name === "ValidationError") {
        const detalhes = Object.values(err.errors).map((e: any) => e.message);
        res.status(400).json({ erro: "Dados invalidos do aluno.", detalhes });
        return;
      }
      console.error("Erro ao cadastrar/vincular filho:", err);
      res.status(500).json({ erro: "Erro ao vincular filho." });
    }
  }

  async desvincularFilho(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }
      await usuarioDAO.desvincularFilho(req.usuario.id, req.params.alunoId);
      const responsavel = await usuarioDAO.buscarPorId(req.usuario.id);
      res.status(200).json({
        mensagem: "Filho desvinculado do perfil.",
        responsavel,
      });
    } catch (err) {
      res.status(400).json({ erro: "Erro ao desvincular filho." });
    }
  }

  async excluirMinhaConta(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const contratos = await contratoDAO.listarPorUsuario(
        req.usuario.id,
        req.usuario.perfil
      );
      const temAtivo = contratos.some((c) => c.status === StatusContrato.ATIVO);
      if (temAtivo) {
        res.status(409).json({
          erro: "Encerre seus contratos ativos antes de excluir sua conta.",
        });
        return;
      }

      await usuarioDAO.remover(req.usuario.id);
      res.status(200).json({ mensagem: "Conta removida com sucesso." });
    } catch (err) {
      console.error("Erro ao excluir conta:", err);
      res.status(500).json({ erro: "Erro ao excluir conta." });
    }
  }
}
