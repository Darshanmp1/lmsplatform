import { Request, Response, NextFunction } from 'express';
import { videoService } from './service';

export class VideoController {
  async getMeta(req: Request, res: Response, next: NextFunction) {
    try {
      const videoId = parseInt(req.params.videoId);
      if (isNaN(videoId)) {
        res.status(400).json({ error: 'Invalid video ID' });
        return;
      }
      const userId = req.user?.userId;
      const meta = await videoService.getVideoMeta(videoId, userId);
      res.json(meta);
    } catch (error) {
      next(error);
    }
  }
}

export const videoController = new VideoController();
