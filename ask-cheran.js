(() => {
  const root = document.createElement('div');
  root.className = 'ask-cheran-root';
  root.innerHTML = `<div class="ask-launcher" role="group" aria-label="Ask Cheran quick message"><button class="ask-launcher-avatar" type="button" aria-label="Open Ask Cheran assistant"><span class="ask-launcher-icon">✦</span></button><input class="ask-launcher-input" type="text" maxlength="4000" placeholder="Ask me anything about Cheran..." aria-label="Quick question for Ask Cheran"><button class="ask-launcher-send" type="button" aria-label="Send quick question">↑</button></div>
    <section class="ask-panel" aria-label="Ask Cheran AI assistant" aria-hidden="true">
      <header class="ask-header"><div class="ask-header-identity"><span class="ask-avatar">✦</span><div><strong>ASK CHERAN</strong><small><i></i> AI-powered portfolio assistant</small></div></div><div class="ask-header-actions"><button type="button" data-ask-minimize aria-label="Minimize chat">−</button><button type="button" data-ask-close aria-label="Close chat">×</button></div></header>
      <div class="ask-body"><div class="ask-welcome"><p class="ask-eyebrow">AI / PORTFOLIO GUIDE</p><h2>Hey! I'm Cheran's AI assistant.</h2><p>Curious about my projects, technical skills, experience, or achievements? Ask me anything.</p><div class="ask-chips">${['Tell me about Cheran','What are his technical skills?','Explain his SIH project','What projects has he built?','What are his achievements?','How can I contact him?'].map(q => `<button type="button" data-ask-question="${q}">${q}</button>`).join('')}</div></div><div class="ask-messages" aria-live="polite"></div><div class="ask-typing" hidden><span></span><span></span><span></span><em>Thinking</em></div></div>
      <div class="ask-footer"><button type="button" class="ask-clear" data-ask-clear>Clear conversation</button><div class="ask-input-row"><textarea rows="1" maxlength="4000" placeholder="Ask about Cheran’s work…" aria-label="Message for Ask Cheran"></textarea><button type="button" class="ask-send" data-ask-send aria-label="Send message">↗</button></div><small class="ask-hint">Enter to send · Shift + Enter for a new line</small><p class="ask-error" role="status" aria-live="polite"></p></div>
    </section>`;
  document.body.append(root);
  const launcher = root.querySelector('.ask-launcher');
  const launcherAvatar = root.querySelector('.ask-launcher-avatar');
  const launcherInput = root.querySelector('.ask-launcher-input');
  const launcherSend = root.querySelector('.ask-launcher-send');
  const panel = root.querySelector('.ask-panel');
  const body = root.querySelector('.ask-body');
  const welcome = root.querySelector('.ask-welcome');
  const messagesEl = root.querySelector('.ask-messages');
  const typing = root.querySelector('.ask-typing');
  const input = root.querySelector('textarea');
  const send = root.querySelector('[data-ask-send]');
  const errorEl = root.querySelector('.ask-error');
  let history = [];
  let busy = false;
  const apiBaseUrl = (window.VITE_API_BASE_URL || window.ASK_CHERAN_API_BASE_URL || window.location.origin).replace(/\/$/, '');
  const apiEndpoint = `${apiBaseUrl}/api/chat`;

  const escapeHtml = value => value.replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const renderMarkdown = value => escapeHtml(value).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1 ↗</a>').replace(/^[-•] (.+)$/gm, '<li>$1</li>').replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>').replace(/\n/g, '<br>');
  const scrollToEnd = () => { body.scrollTop = body.scrollHeight; };
  const setOpen = open => { panel.classList.toggle('open', open); panel.setAttribute('aria-hidden', String(!open)); launcher.classList.toggle('active', open); if (open) input.focus(); };
  const addMessage = (role, content) => { const item = document.createElement('article'); item.className = `ask-message ${role}`; item.innerHTML = `<div class="ask-message-meta">${role === 'user' ? 'YOU' : 'CHERAN AI'}</div><div class="ask-message-content">${role === 'assistant' ? renderMarkdown(content) : escapeHtml(content).replace(/\n/g, '<br>')}</div>${role === 'assistant' ? '<button type="button" class="ask-copy" aria-label="Copy response">Copy</button>' : ''}`; if (role === 'assistant') item.querySelector('.ask-copy').addEventListener('click', async event => { await navigator.clipboard?.writeText(content); event.currentTarget.textContent = 'Copied'; setTimeout(() => { event.currentTarget.textContent = 'Copy'; }, 1200); }); messagesEl.append(item); scrollToEnd(); };
  const showError = message => { errorEl.textContent = message; };
  const ask = async question => {
    const content = question.trim();
    if (!content || busy) return;
    busy = true; showError(''); welcome.hidden = true; addMessage('user', content); history.push({ role:'user', content }); input.value = ''; input.style.height = 'auto'; typing.hidden = false; send.disabled = true; scrollToEnd();
    try {
      let response;
      try {
        response = await fetch(apiEndpoint, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ messages: history }) });
      } catch (networkError) {
        throw new Error(`Ask Cheran backend is unreachable at ${apiEndpoint}. Deploy api/chat.js or configure ASK_CHERAN_API_BASE_URL.`);
      }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || `Ask Cheran backend returned HTTP ${response.status}. Check /api/health and deployment environment variables.`);
      const answer = payload.message || 'I do not have a verified answer for that yet.';
      history.push({ role:'assistant', content: answer }); addMessage('assistant', answer);
    } catch (error) { history.pop(); showError(error.message); }
    finally { busy = false; typing.hidden = true; send.disabled = false; input.focus(); scrollToEnd(); }
  };
  const submitLauncherQuestion = () => { const question = launcherInput.value; if (!question.trim() || busy) return; launcherInput.value = ''; setOpen(true); ask(question); };
  launcherAvatar.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
  launcherSend.addEventListener('click', submitLauncherQuestion);
  launcherInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); submitLauncherQuestion(); } });
  root.querySelector('[data-ask-close]').addEventListener('click', () => setOpen(false));
  root.querySelector('[data-ask-minimize]').addEventListener('click', () => setOpen(false));
  root.querySelectorAll('[data-ask-question]').forEach(button => button.addEventListener('click', () => ask(button.dataset.askQuestion)));
  root.querySelector('[data-ask-clear]').addEventListener('click', () => { history = []; messagesEl.replaceChildren(); welcome.hidden = false; showError(''); input.focus(); });
  send.addEventListener('click', () => ask(input.value));
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; });
  input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); ask(input.value); } });
})();
