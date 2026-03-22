import { Router, Request, Response } from 'express';
import { healthController } from './controller';

const router = Router();

router.get('/', (req: Request, res: Response) => healthController.check(req, res));

export default router;
