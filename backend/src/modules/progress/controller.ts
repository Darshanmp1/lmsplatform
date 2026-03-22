import { Request, Response, NextFunction } from 'express';
import { progressService } from './service';

export class ProgressController {
  async getSubjectProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const subjectId = parseInt(req.params.subjectId);
      if (isNaN(subjectId)) {
        res.status(400).json({ error: 'Invalid subject ID' });
        return;
      }
      const progress = await progressService.getSubjectProgress(userId, subjectId);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  async getVideoProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const videoId = parseInt(req.params.videoId);
      if (isNaN(videoId)) {
        res.status(400).json({ error: 'Invalid video ID' });
        return;
      }
      const progress = await progressService.getVideoProgress(userId, videoId);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  async updateVideoProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const videoId = parseInt(req.params.videoId);
      if (isNaN(videoId)) {
        res.status(400).json({ error: 'Invalid video ID' });
        return;
      }

      const { last_position_seconds, is_completed } = req.body;

      if (typeof last_position_seconds !== 'number') {
        res.status(400).json({ error: 'last_position_seconds is required and must be a number' });
        return;
      }

      const progress = await progressService.updateVideoProgress(
        userId,
        videoId,
        last_position_seconds,
        is_completed === true
      );
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }
}

export const progressController = new ProgressController();
