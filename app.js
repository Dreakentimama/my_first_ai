const MODEL = 'gemini-3.5-flash-lite';
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const INSTRUCTIONS = `You are a friendly assistant for a small business.
Answer in English, briefly and clearly, in plain text without Markdown.
Never invent prices, stock or delivery dates; say the business will confirm them.`;

const $ = id => document.getElementById(id);
const history = [];

function addMessage(text, type) {
  const bubble = document.createElement('p');
  bubble.className = `message ${type}`;
  bubble.textContent = text;
  $('chat').append(bubble);
  $('chat').scrollTop = $('chat').scrollHeight;
  return bubble;
}

async function ask(key, contents) {
  const response = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
      contents,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `HTTP ${response.status}`);
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
  if (!text) throw new Error('No answer came back. Try again.');
  return text;
}

$('form').onsubmit = async event => {
  event.preventDefault();
  const key = $('key').value.trim();
  const text = $('input').value.trim();
  if (!text || $('send').disabled) return;
  if (!key) {
    addMessage('Enter your Gemini API key at the top first.', 'error');
    return;
  }
  const question = { role: 'user', parts: [{ text }] };
  addMessage(text, 'user');
  $('input').value = '';
  $('send').disabled = true;
  const bubble = addMessage('...', 'ai');
  try {
    const answer = await ask(key, [...history, question]);
    history.push(question, { role: 'model', parts: [{ text: answer }] });
    bubble.textContent = answer;
  } catch (error) {
    bubble.className = 'message error';
    bubble.textContent = `Error: ${error.message}`;
    $('input').value = text;
  } finally {
    $('send').disabled = false;
    $('chat').scrollTop = $('chat').scrollHeight;
  }
};

// Enter sends; Shift+Enter starts a new line.
$('input').onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('form').requestSubmit();
  }
};
