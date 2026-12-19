// The Gemini call itself runs on our server (server/advisor.js) so the API key stays private.
const FALLBACK =
  "I'm sorry, I'm having trouble connecting to the insurance database right now. Please try again or contact our agent directly at +91 95405 98999.";

export const getPolicyAdvice = async (userInput: string) => {
  try {
    const res = await fetch('/api/advice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: userInput }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return data.error ? `${data.error} You can also call our agent at +91 95405 98999.` : FALLBACK;
    return data.answer as string;
  } catch (error) {
    console.error('Advisor error:', error);
    return FALLBACK;
  }
};
