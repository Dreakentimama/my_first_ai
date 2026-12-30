const MODEL = 'gemini-3.5-flash-lite';
const API = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}`;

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

function setStatus(text, type = '') {
  $('status').textContent = text;
  $('status').className = type;
}

// Looks up the model with the key: a quick check that uses no chat request.
async function checkConnection() {
  const key = $('key').value.trim();
  if (!key) return setStatus('Not connected');
  if (!navigator.onLine) return setStatus('Offline', 'bad');
  setStatus('Connecting...');
  let ok = false;
  try {
    ok = (await fetch(API, { headers: { 'x-goog-api-key': key } })).ok;
  } catch {}
  if (key !== $('key').value.trim()) return; // the key changed while we waited
  setStatus(ok ? 'Connected' : 'Connection failed', ok ? 'ok' : 'bad');
}

let timer;
$('key').oninput = () => {
  clearTimeout(timer);
  setStatus('Not connected');
  timer = setTimeout(checkConnection, 600);
};
window.ononline = checkConnection;
window.onoffline = () => setStatus('Offline', 'bad');
checkConnection();

// Streams the answer, calling onPart for each piece of thinking or reply.
async function ask(key, contents, onPart) {
  const response = await fetch(`${API}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
      contents,
      generationConfig: { thinkingConfig: { includeThoughts: true, thinkingLevel: 'low' } },
    }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error?.message || `HTTP ${response.status}`);
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    buffer += value || '';
    const lines = buffer.split('\n');
    buffer = done ? '' : lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = JSON.parse(line.slice(5));
      if (data.error) throw new Error(data.error.message);
      for (const part of data.candidates?.[0]?.content?.parts || []) {
        if (part.text) onPart(part.text, part.thought);
      }
    }
    if (done) return;
  }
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

  const bubble = addMessage('', 'ai');
  const thinking = document.createElement('span');
  const reply = document.createElement('span');
  thinking.className = 'thinking';
  thinking.textContent = 'Thinking...';
  bubble.append(thinking, reply);
  let thoughts = '';
  let answer = '';

  try {
    await ask(key, [...history, question], (piece, isThought) => {
      if (isThought) {
        thoughts += piece;
        thinking.textContent = thoughts.replaceAll('**', '').trim();
      } else {
        answer += piece;
        reply.textContent = answer;
        thinking.classList.add('done');
      }
      $('chat').scrollTop = $('chat').scrollHeight;
    });
    if (!answer) throw new Error('No answer came back. Try again.');
    thinking.classList.add('done');
    setTimeout(() => thinking.remove(), 400);
    history.push(question, { role: 'model', parts: [{ text: answer }] });
    setStatus('Connected', 'ok');
  } catch (error) {
    bubble.className = 'message error';
    bubble.textContent = `Error: ${error.message}`;
    $('input').value = text;
    checkConnection();
  } finally {
    $('send').disabled = false;
  }
};

// Enter sends; Shift+Enter starts a new line.
$('input').onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('form').requestSubmit();
  }
};
