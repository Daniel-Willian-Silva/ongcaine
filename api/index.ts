import { createApiApp } from '../server.ts';

// Ponto de entrada Serverless na Vercel para atender todas as rotas /api/v1/*
const app = createApiApp();

export default app;
