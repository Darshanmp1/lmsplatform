import { Request, Response, NextFunction } from 'express';
import { subjectService } from './service';

export class SubjectController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 12;
      const result = await subjectService.listPublished(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.subjectId);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid subject ID' });
        return;
      }
      const subject = await subjectService.getById(id);
      res.json(subject);
    } catch (error) {
      next(error);
    }
  }

  async getTree(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.subjectId);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid subject ID' });
        return;
      }
      const userId = req.user?.userId;
      const tree = await subjectService.getTree(id, userId);
      res.json(tree);
    } catch (error) {
      next(error);
    }
  }

  async getFirstVideo(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.subjectId);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid subject ID' });
        return;
      }
      const userId = req.user?.userId;
      const result = await subjectService.getFirstVideo(id, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async generateThumbnail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.subjectId);
      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid subject ID' });
        return;
      }
      const result = await subjectService.generateThumbnail(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const subjectController = new SubjectController();
