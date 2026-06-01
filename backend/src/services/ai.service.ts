import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function triageEmergency(userMessage: string): Promise<string> {
  try {
    const result = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 250,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: `You are an emergency triage assistant for SafeMap India.
Be extremely concise — this is a real emergency situation.
Always respond in this format:
EMERGENCY TYPE: (1-3 words)
IMMEDIATE ACTION: (one sentence — what to do RIGHT NOW)
CONTACT: (choose the most appropriate: police / fire / medical / pharmacy / none)
FIRST AID: (1-2 sentences of relevant first aid if applicable)

Guidelines for CONTACT field:
- police → crime, theft, accident, violence, danger
- fire → fire, smoke, gas leak, explosion
- medical → heart attack, unconscious, severe injury, bleeding, breathing problems
- pharmacy → medicine needed, prescription, insulin, tablets, minor illness
- none → minor issue, information only

User message: ${userMessage}`
        }
      ]
    });
    return result.choices[0].message.content || 'Unable to analyze.';
  } catch (e) {
    console.error('Groq triage error:', e);
    return 'Unable to analyze. Please call emergency services directly: 112';
  }
}

export async function parseVoiceIntent(
  transcript: string
): Promise<{ action: string; type: string } | null> {
  try {
    const result = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 100,
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `You extract emergency intent from voice commands.
Return ONLY valid JSON with no explanation or markdown:
{"action":"sos|navigate|cancel","type":"fire_station|police|hospital|pharmacy|toilet|fuel|null"}

Voice command: ${transcript}`
        }
      ]
    });
    const text = result.choices[0].message.content || '';
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  } catch (e) {
    console.error('Groq voice error:', e);
    return null;
  }
}