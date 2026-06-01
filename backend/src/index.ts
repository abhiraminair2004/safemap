import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import 'dotenv/config';
import { hazardsRouter } from './routes/hazards';
import { stationsRouter } from './routes/stations';
import { alertRouter } from './routes/alerts';
import { authRouter } from './routes/auth';
import { initSocket } from './socket/location';
import { connectRedis } from './services/cache.service';
import './services/queue.service';  // Starts the BullMQ worker
import { aiRouter } from './routes/ai';

const app = express();
connectRedis().catch(console.error);
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173' }
});
 
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/ai', aiRouter);
app.use('/api/hazards', hazardsRouter);
app.use('/api/stations', stationsRouter);
app.use('/api/alerts', alertRouter);
app.use('/api/auth', authRouter);
app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date() }));
 
initSocket(io);
 
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`SafeMap backend running at http://localhost:${PORT}`);
});

