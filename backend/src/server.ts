import app from './app';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`🚀 LMS Backend running on port ${env.PORT}`);
  console.log(`📍 Health check: http://localhost:${env.PORT}/api/health`);
  console.log(`🌐 CORS origin: ${env.CORS_ORIGIN}`);
});

export default server;
