import { Request, Response } from "express";
import { ProfessorDAO } from "../dao/ProfessorDAO";

const professorDAO = new ProfessorDAO();

export class ProfessorController {
  async criarDisciplina(req: Request, res: Response): Promise<void> {
    try {
      const { nome, descricao } = req.body;
      if (!nome) {
        res.status(400).json({ erro: "Informe o nome da disciplina." });
        return;
      }

      const disciplina = await professorDAO.criarDisciplina(nome, descricao);
      res.status(201).json(disciplina);
    } catch (err: any) {
      if (err?.code === 11000) {
        res.status(409).json({ erro: "Disciplina ja cadastrada." });
        return;
      }
      res.status(400).json({ erro: "Erro ao cadastrar disciplina." });
    }
  }

  async listarDisciplinas(_req: Request, res: Response): Promise<void> {
    try {
      const disciplinas = await professorDAO.listarDisciplinas();
      res.status(200).json(disciplinas);
    } catch (err) {
      res.status(500).json({ erro: "Erro ao listar disciplinas." });
    }
  }

  async cadastrarDisponibilidade(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }

      const { disciplinaId, diaSemana, horaInicio, horaFim } = req.body;

      if (!disciplinaId || !diaSemana || !horaInicio || !horaFim) {
        res.status(400).json({
          erro: "Informe disciplinaId, diaSemana, horaInicio e horaFim.",
        });
        return;
      }

      const novaDisp = await professorDAO.adicionarDisponibilidade({
        professor: req.usuario.id,
        disciplina: disciplinaId,
        diaSemana: String(diaSemana).toUpperCase(),
        horaInicio,
        horaFim,
        disponivel: true,
      });

      res.status(201).json({
        mensagem: "Horario disponivel cadastrado com sucesso.",
        disponibilidade: novaDisp,
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        res.status(409).json({ erro: "Voce ja cadastrou esse mesmo dia e horario." });
        return;
      }
      if (err?.name === "ValidationError") {
        res.status(400).json({ erro: "Dados de disponibilidade invalidos.", detalhe: err.message });
        return;
      }
      console.error("Erro disponibilidade:", err);
      res.status(500).json({ erro: "Erro ao salvar disponibilidade." });
    }
  }

  async minhasDisponibilidades(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }
      const lista = await professorDAO.listarDisponibilidadesDoProfessor(req.usuario.id);
      res.status(200).json(lista);
    } catch (err) {
      res.status(500).json({ erro: "Erro ao listar suas disponibilidades." });
    }
  }

  async removerDisponibilidade(req: Request, res: Response): Promise<void> {
    try {
      if (!req.usuario) {
        res.status(401).json({ erro: "Nao autenticado." });
        return;
      }
      const removida = await professorDAO.removerDisponibilidade(
        req.params.id,
        req.usuario.id
      );
      if (!removida) {
        res.status(404).json({
          erro: "Disponibilidade nao encontrada ou ja vinculada a um contrato ativo.",
        });
        return;
      }
      res.status(200).json({ mensagem: "Horario removido com sucesso." });
    } catch (err) {
      res.status(400).json({ erro: "Erro ao remover disponibilidade." });
    }
  }

  async buscarProfessoresDisponiveis(req: Request, res: Response): Promise<void> {
    try {
      const disciplinaQuery = req.query.disciplina ? String(req.query.disciplina) : undefined;
      const diaSemana = req.query.diaSemana ? String(req.query.diaSemana) : undefined;

      let disciplinaId: string | undefined;

      if (disciplinaQuery) {
        if (/^[0-9a-fA-F]{24}$/.test(disciplinaQuery)) {
          disciplinaId = disciplinaQuery;
        } else {
          const disc = await professorDAO.buscarDisciplinaPorNome(disciplinaQuery);
          if (!disc) {
            res.status(200).json({ total: 0, professores: [] });
            return;
          }
          disciplinaId = String(disc._id);
        }
      }

      const horariosLivres = await professorDAO.buscarDisponibilidadesLivres({
        disciplinaId,
        diaSemana,
      });

      const mapaProfessores = new Map<string, any>();

      for (const item of horariosLivres) {
        const prof: any = item.professor;
        if (!prof) continue;

        const profId = prof._id.toString();
        if (!mapaProfessores.has(profId)) {
          mapaProfessores.set(profId, {
            id: prof._id,
            nome: prof.nome,
            email: prof.email,
            telefone: prof.telefone,
            formacao: prof.formacao,
            biografia: prof.biografia,
            voluntario: prof.voluntario,
            cidade: prof.endereco?.cidade || "Caraguatatuba",
            horariosDisponiveis: [],
          });
        }

        mapaProfessores.get(profId).horariosDisponiveis.push({
          disponibilidadeId: item._id,
          disciplina: item.disciplina,
          diaSemana: item.diaSemana,
          horaInicio: item.horaInicio,
          horaFim: item.horaFim,
        });
      }

      const lista = Array.from(mapaProfessores.values());
      res.status(200).json({
        total: lista.length,
        professores: lista,
      });
    } catch (err) {
      console.error("Erro ao buscar professores disponiveis:", err);
      res.status(500).json({ erro: "Erro ao consultar professores disponiveis." });
    }
  }
}
