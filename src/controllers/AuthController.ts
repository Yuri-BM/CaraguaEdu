import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UsuarioDAO } from "../dao/UsuarioDAO";
import { PerfilUsuario } from "../models/enums";

const usuarioDAO = new UsuarioDAO();

function gerarToken(usuario: any): string {
  const secret = process.env.JWT_SECRET || "caragua_edu_chave_secreta_2026";
  const expiresIn = (process.env.JWT_EXPIRES_IN || "1d") as jwt.SignOptions["expiresIn"];

  return jwt.sign(
    {
      id: String(usuario._id),
      email: usuario.email,
      perfil: usuario.perfil,
    },
    secret,
    { expiresIn }
  );
}

export class AuthController {
  async registrar(req: Request, res: Response): Promise<void> {
    try {
      const { perfil, senha, ...resto } = req.body;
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

      const cpfNormalizado = String(resto.cpf || "").replace(/\D/g, "");
      if (cpfNormalizado.length !== 11) {
        res.status(400).json({ erro: "Informe um CPF valido com 11 digitos." });
        return;
      }

      const senhaHash = await bcrypt.hash(senha, 10);

      const novoUsuario = await usuarioDAO.criar(perfilValido, {
        ...resto,
        cpf: cpfNormalizado,
        senha: senhaHash,
      });

      const token = gerarToken(novoUsuario);
      const usuarioResposta: any = novoUsuario.toObject();
      delete usuarioResposta.senha;

      res.status(201).json({
        mensagem: "Cadastro realizado com sucesso.",
        token,
        usuario: usuarioResposta,
      });
    } catch (err: any) {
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

      console.error("Erro no registro:", err);
      res.status(500).json({ erro: "Erro interno ao realizar cadastro." });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { identificador, email, cpf, senha } = req.body;
      const loginInformado = identificador || email || cpf;

      if (!loginInformado || !senha) {
        res.status(400).json({ erro: "Informe CPF ou e-mail e a senha." });
        return;
      }

      const usuario = await usuarioDAO.buscarParaLogin(loginInformado);
      if (!usuario) {
        res.status(401).json({ erro: "Credenciais invalidas." });
        return;
      }

      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      if (!senhaValida) {
        res.status(401).json({ erro: "Credenciais invalidas." });
        return;
      }

      const token = gerarToken(usuario);

      res.status(200).json({
        mensagem: "Login realizado com sucesso",
        token,
        usuario: {
          id: usuario._id,
          nome: usuario.nome,
          email: usuario.email,
          perfil: usuario.perfil,
        },
      });
    } catch (error) {
      console.error("Erro no login:", error);
      res.status(500).json({ erro: "Erro interno ao realizar login." });
    }
  }

  async me(req: Request, res: Response): Promise<void> {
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

      res.status(200).json(usuario);
    } catch (err) {
      console.error("Erro ao buscar perfil logado:", err);
      res.status(500).json({ erro: "Erro ao consultar dados do usuario." });
    }
  }
}
