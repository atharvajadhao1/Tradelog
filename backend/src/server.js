const { env, validateProductionEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { createApp } = require('./app');

async function startServer() {
  try {
    if (env.isProduction) {
      validateProductionEnv();
    }

    await connectDB(env.mongoUri);
    console.log('[DB] Connected to MongoDB successfully');

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`[API] TradeLog server running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`[API] Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[API] Shutdown complete');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

startServer();
