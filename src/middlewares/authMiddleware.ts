import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { PerfilUsuario } from "../models/enums";

export interface TokenPayload {
  id: string;
  email: string;
  perfil: PerfilUsuario;
}

declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

export function autenticarJWT(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ erro: "Token de autenticacao nao informado." });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET || "caragua_edu_chave_secreta_2026";

  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    req.usuario = decoded;
    next();
  } catch (err) {
    res.status(401).json({ erro: "Token invalido ou expirado." });
  }
}

export function permitirPerfis(...perfisPermitidos: PerfilUsuario[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      res.status(401).json({ erro: "Usuario nao autenticado." });
      return;
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      res.status(403).json({
        erro: `Acesso negado. Perfil '${req.usuario.perfil}' nao possui permissao para esta acao.`,
      });
      return;
    }

    next();
  };
}
