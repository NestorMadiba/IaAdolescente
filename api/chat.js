export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, system, history } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Falta el prompt' });
  }

  const systemPrompt = system || `Eres un asistente de IA en un laboratorio educativo para adolescentes.
Tu tono es joven, directo, entusiasta y auténtico. No uses frases corporativas.
Usa emojis con moderación cuando sumen valor.
Sé concreto y útil. Responde en máximo 200 palabras a menos que sea necesario más.
El objetivo es que el adolescente vea que la IA es poderosa y divertida de usar.
Responde siempre en español.`;

  const messages = [];
  if (Array.isArray(history) && history.length > 0) {
    history.forEach(m => {
      if (m.role && m.content) {
        messages.push({ role: m.role, content: m.content });
      }
    });
  }
  messages.push({ role: 'user', content: prompt });

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1000,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Error de API' });
    }

    const text = data.choices?.[0]?.message?.content || '';
    return res.status(200).json({ text });

  } catch (err) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
