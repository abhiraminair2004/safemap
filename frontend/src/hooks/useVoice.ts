import { useState, useCallback } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Intent definitions — keyword matching
const INTENTS = [
  { keywords: ['police', 'cop', 'robbery', 'theft', 'crime'], action: 'sos', type: 'police' },
  { keywords: ['fire', 'burning', 'flame', 'smoke'], action: 'sos', type: 'fire_station' },
  { keywords: ['hospital', 'ambulance', 'heart', 'injured', 'accident', 'hurt', 'pain'], action: 'sos', type: 'hospital' },
  { keywords: ['pharmacy', 'medicine', 'drug', 'medical store', 'chemist'], action: 'navigate', type: 'pharmacy' },
  { keywords: ['toilet', 'bathroom', 'restroom', 'washroom', 'loo', 'pee'], action: 'navigate', type: 'toilet' },
  { keywords: ['petrol', 'fuel', 'gas station', 'petrol pump', 'diesel'], action: 'navigate', type: 'fuel' },
  { keywords: ['blood bank', 'blood', 'donate'], action: 'navigate', type: 'hospital' },
];

function speak(text: string) {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 0.85;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

export function useVoice(onIntent: (action: string, type: string, transcript: string) => void) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const startListening = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice is only supported in Chrome or Edge browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      speak('Listening');
    };

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript.toLowerCase().trim();
      setTranscript(text);
      setListening(false);
      console.log('Voice heard:', text);

      const match = INTENTS.find(intent =>
        intent.keywords.some(keyword => text.includes(keyword))
      );

      if (match) {
        onIntent(match.action, match.type, text);
      } else {
        speak('Let me check that...');
        try {
          const res = await axios.post(`${API}/api/ai/voice-intent`, { transcript: text });
          const intent = res.data.intent;

          if (intent && intent.action && intent.type !== 'null') {
            onIntent(intent.action, intent.type, text);
          } else {
            speak('Sorry, I did not understand. Try saying: find nearest hospital, call police, or take me to pharmacy');
          }
        } catch {
          speak('Sorry, I could not process that. Please tap a button instead.');
        }
      }
    };

    recognition.onerror = (event: any) => {
      setListening(false);
      if (event.error !== 'no-speech') {
        speak('Could not hear you. Please try again.');
      }
    };

    recognition.onend = () => setListening(false);
    recognition.start();
  }, [onIntent]);

  return { listening, transcript, startListening, speak };
}