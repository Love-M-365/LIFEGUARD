// AI policy advisor. Runs on the server so the Gemini key never reaches the browser,
// and so repeated questions are answered from cache instead of using up the API quota.
import { GoogleGenAI } from '@google/genai';

const CACHE_MAX = 300;
const CACHE_TTL = 24 * 60 * 60 * 1000;
const cache = new Map(); // normalised question -> { text, at }

const prompt = (question) => `You are a professional LIC (Life Insurance Corporation of India) expert advisor.
A customer is asking: "${question}".
Based on typical LIC products like Jeevan Umang (Whole life), Jeevan Labh (Savings), Jeevan Amar (Term), and Jeevan Lakshya (Child),
recommend the best approach. Keep it professional, empathetic, and encouraging.
Focus on the financial security of their family.
Format the response with clear bullet points and a concluding call to action to speak with the agent.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createAdvisor({ apiKey, model }) {
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  async function generate(question) {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt(question),
          config: { temperature: 0.7, topP: 0.9 },
        });
        return response.text;
      } catch (err) {
        // Gemini answers 429 when the key's per-minute quota is used up; wait once and retry.
        if (err?.status === 429 && attempt === 0) {
          await sleep(2000);
          continue;
        }
        throw err;
      }
    }
  }

  return async function adviceHandler(req, res) {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 500) : '';
    if (!question) return res.status(400).json({ error: 'Please type a question.' });
    if (!ai) return res.status(503).json({ error: 'The AI advisor is not available right now.' });

    const key = question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL) return res.json({ answer: hit.text });

    try {
      const text = await generate(question);
      if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
      cache.set(key, { text, at: Date.now() });
      res.json({ answer: text });
    } catch (err) {
      console.error('Gemini error', err?.status, err?.message);
      const busy = err?.status === 429;
      res.status(busy ? 503 : 502).json({
        error: busy
          ? 'Our AI advisor is busy right now. Please try again in a minute.'
          : 'The AI advisor could not answer right now.',
      });
    }
  };
}
