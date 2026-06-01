import { Router } from 'express';
import { triageEmergency, parseVoiceIntent } from '../services/ai.service';
 
export const aiRouter = Router();
 
// POST /api/ai/triage — chatbot endpoint
aiRouter.post('/triage', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'message required' });
  const response = await triageEmergency(message);
  res.json({ response });
});
 
// POST /api/ai/voice-intent — voice fallback endpoint
aiRouter.post('/voice-intent', async (req, res) => {
  const { transcript } = req.body;
  if (!transcript) return res.status(400).json({ error: 'transcript required' });
  const intent = await parseVoiceIntent(transcript);
  res.json({ intent });
});
