import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { UsuarioDAO } from "../dao/UsuarioDAO";
import { PerfilUsuario } from "../models/enums";

const usuarioDAO = new UsuarioDAO();

export class UsuarioController {
  async criar(req: Request, res: Response): Promise<void> {
    try {
      const { perfil, senha, ...resto } = req.body;
      // console.log("Body cadastro:", req.body);
      // TODO: adicionar validacao dos digitos verificadores do CPF nas proximas versoes

      const perfilValido = (perfil as PerfilUsuario) || PerfilUsuario.RESPONSAVEL;
      if (!Object.values(PerfilUsuario).includes(perfilValido)) {
        res.status(400).json({
          erro: "Perfil invalido. Use Aluno, ResponsavelAluno ou Professor.",
        });
        return;
      }

      if (!senha || String(senha).length < 6) {
        res.status(400).json({ erro: "A senha deve possuir pelo menos 6 caracteres." });
        return;
      }

      const senhaHash = await bcrypt.hash(senha, 10);

      const novoUsuario = await usuarioDAO.criar(perfilValido, {
        ...resto,
        senha: senhaHash,
      });

      const usuarioResposta: any = novoUsuario.toObject();
      delete usuarioResposta.senha;

      res.status(201).json({
        mensagem: "Usuario cadastrado com sucesso.",
        usuario: usuarioResposta,
      });
    } catch (err: any) {
      // erro de chave duplicada no MongoDB (CPF ou email repetido)
      if (err?.code === 11000) {
        const campo = Object.keys(err.keyPattern || {})[0] || "campo";
        res.status(409).json({ erro: `Ja existe um usuario cadastrado com este ${campo}.` });
        return;
      }

      if (err?.name === "ValidationError") {
        const detalhes = Object.values(err.errors).map((e: any) => e.message);
        res.status(400).json({ erro: "Dados invalidos no cadastro.", detalhes });
        return;
      }

      console.error("Erro ao cadastrar usuario:", err);
      res.status(500).json({ erro: "Erro interno ao cadastrar usuario." });
    }
  }

  async listar(req: Request, res: Response): Promise<void> {
    try {
      const perfil = req.query.perfil ? String(req.query.perfil) : undefined;
      const usuarios = await usuarioDAO.listarTodos(perfil);
      res.status(200).json(usuarios);
    } catch (err) {
      console.log("Erro listar usuarios:", err);
      res.status(500).json({ erro: "Erro ao listar usuarios." });
    }
  }

  async buscarPorId(req: Request, res: Response): Promise<void> {
    try {
      const usuario = await usuarioDAO.buscarPorId(req.params.id);
      if (!usuario) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }
      res.status(200).json(usuario);
    } catch (err) {
      res.status(400).json({ erro: "ID de usuario invalido." });
    }
  }

  async atualizar(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const dadosAtualizacao = { ...req.body };

      // nao deixa alterar o perfil ou senha direto por aqui sem hash
      delete dadosAtualizacao.perfil;
      if (dadosAtualizacao.senha) {
        dadosAtualizacao.senha = await bcrypt.hash(dadosAtualizacao.senha, 10);
      }

      const atualizado = await usuarioDAO.atualizar(id, dadosAtualizacao);
      if (!atualizado) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }

      res.status(200).json({
        mensagem: "Usuario atualizado com sucesso.",
        usuario: atualizado,
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        res.status(409).json({ erro: "CPF ou email ja esta em uso." });
        return;
      }
      res.status(400).json({ erro: "Erro ao atualizar usuario.", detalhe: err?.message });
    }
  }

  async remover(req: Request, res: Response): Promise<void> {
    try {
      const removido = await usuarioDAO.remover(req.params.id);
      if (!removido) {
        res.status(404).json({ erro: "Usuario nao encontrado." });
        return;
      }
      res.status(200).json({ mensagem: "Usuario removido com sucesso." });
    } catch (err) {
      res.status(400).json({ erro: "Erro ao remover usuario." });
    }
  }

  async vincularFilho(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Usuario nao autenticado." });
        return;
      }

      const { alunoId } = req.body;
      if (!alunoId) {
        res.status(400).json({ erro: "Informe o alunoId para vincular." });
        return;
      }

      const aluno = await usuarioDAO.buscarPorId(alunoId);
      if (!aluno || aluno.perfil !== PerfilUsuario.ALUNO) {
        res.status(404).json({ erro: "Aluno nao encontrado." });
        return;
      }

      await usuarioDAO.vincularFilho(req.usuario.id, alunoId);

      const responsavelAtualizado = await usuarioDAO.buscarPorId(req.usuario.id);
      res.status(200).json({
        mensagem: "Aluno vinculado ao responsavel com sucesso.",
        responsavel: responsavelAtualizado,
      });
    } catch (err) {
      console.error("Erro ao vincular filho:", err);
      res.status(500).json({ erro: "Erro ao vincular filho." });
    }
  }
}
