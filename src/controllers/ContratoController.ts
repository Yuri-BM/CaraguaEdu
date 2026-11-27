import { Request, Response } from "express";
import { ContratoDAO } from "../dao/ContratoDAO";
import { ProfessorDAO } from "../dao/ProfessorDAO";
import { UsuarioDAO } from "../dao/UsuarioDAO";
import { PerfilUsuario, StatusContrato } from "../models/enums";

const contratoDAO = new ContratoDAO();
const professorDAO = new ProfessorDAO();
const usuarioDAO = new UsuarioDAO();

export class ContratoController {
  async criar(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Usuario nao autenticado." });
        return;
      }

      const { alunoId, disponibilidadeId, observacoes } = req.body;

      if (!alunoId || !disponibilidadeId) {
        res.status(400).json({
          erro: "Informe alunoId e disponibilidadeId para gerar o contrato.",
        });
        return;
      }

      const aluno = await usuarioDAO.buscarPorId(alunoId);
      if (!aluno || aluno.perfil !== PerfilUsuario.ALUNO) {
        res.status(404).json({ erro: "Aluno informado nao foi encontrado." });
        return;
      }

      const disp: any = await professorDAO.buscarDisponibilidadePorId(disponibilidadeId);
      if (!disp) {
        res.status(404).json({ erro: "Horario de disponibilidade nao encontrado." });
        return;
      }

      // verifica se ja existe contrato ativo nesse horario
      const conflito = await contratoDAO.buscarAtivoPorDisponibilidade(disponibilidadeId);
      if (!disp.disponivel || conflito) {
        res.status(409).json({
          erro: "Este horario do professor ja esta ocupado por outro contrato.",
        });
        return;
      }

      const novoContrato = await contratoDAO.criar({
        responsavel: req.usuario.id,
        aluno: alunoId,
        professor: disp.professor._id,
        disciplina: disp.disciplina._id,
        disponibilidade: disp._id,
        observacoes: observacoes || "",
        status: StatusContrato.ATIVO,
      });

      // marca o horario do professor como ocupado
      await professorDAO.atualizarStatusDisponibilidade(disp._id.toString(), false);

      const contratoCompleto = await contratoDAO.buscarPorId(String(novoContrato._id));

      res.status(201).json({
        mensagem: "Contrato pedagogico criado com sucesso.",
        contrato: contratoCompleto,
      });
    } catch (err) {
      console.error("Erro ao criar contrato:", err);
      res.status(500).json({ erro: "Erro interno ao criar contrato pedagogico." });
    }
  }

  async listarMeusContratos(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const contratos = await contratoDAO.listarPorUsuario(
        req.usuario.id,
        req.usuario.perfil
      );

      res.status(200).json({
        total: contratos.length,
        contratos,
      });
    } catch (err) {
      console.log("erro listar contratos:", err);
      res.status(500).json({ erro: "Erro ao listar contratos." });
    }
  }

  async atualizarStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const statusNovo = (req.body.status || StatusContrato.ENCERRADO) as StatusContrato;

      if (!Object.values(StatusContrato).includes(statusNovo)) {
        res.status(400).json({ erro: "Status invalido. Use ATIVO, ENCERRADO ou CANCELADO." });
        return;
      }

      const contratoAtual: any = await contratoDAO.buscarPorId(id);
      if (!contratoAtual) {
        res.status(404).json({ erro: "Contrato nao encontrado." });
        return;
      }

      const contratoAtualizado = await contratoDAO.atualizarStatus(id, statusNovo);

      // se encerrou ou cancelou, libera novamente o horario na agenda do professor
      if (
        statusNovo === StatusContrato.ENCERRADO ||
        statusNovo === StatusContrato.CANCELADO
      ) {
        const dispId = contratoAtual.disponibilidade?._id?.toString();
        if (dispId) {
          await professorDAO.atualizarStatusDisponibilidade(dispId, true);
        }
      }

      res.status(200).json({
        mensagem: `Contrato atualizado para ${statusNovo}.`,
        contrato: contratoAtualizado,
      });
    } catch (err) {
      console.error("Erro ao atualizar status do contrato:", err);
      res.status(400).json({ erro: "Erro ao atualizar contrato." });
    }
  }
}
