import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UsuarioDAO } from "../dao/UsuarioDAO";

const usuarioDAO = new UsuarioDAO();

export class AuthController {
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

      const secret = process.env.JWT_SECRET || "caragua_edu_chave_secreta_2026";
      const expiresIn = (process.env.JWT_EXPIRES_IN || "1d") as jwt.SignOptions["expiresIn"];

      const token = jwt.sign(
        {
          id: String(usuario._id),
          email: usuario.email,
          perfil: usuario.perfil,
        },
        secret,
        { expiresIn }
      );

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
      console.log("erro ao buscar perfil logado:", err);
      res.status(500).json({ erro: "Erro ao consultar dados do usuario." });
    }
  }
}
