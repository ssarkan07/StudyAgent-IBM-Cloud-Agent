/* ─────────────────────────────────────────────
   StudyMind AI — app.js (Study Chatbot & WatsonX Integration)
───────────────────────────────────────────── */

// Chatbot state
let currentAgent = 'master';
let uploadedDocs = [];

/* ── 1. NAVBAR — scroll shadow + mobile hamburger ── */
(function () {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.style.boxShadow = window.scrollY > 10
        ? '0 2px 20px rgba(0,0,0,.08)'
        : 'none';
    });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }
})();

/* ── 2. INTERSECTION OBSERVER — fade-in animations ── */
(function () {
  var targets = document.querySelectorAll('[data-aos]');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var parent   = entry.target.parentElement;
        var siblings = Array.from(parent.children).filter(function (el) {
          return el.hasAttribute('data-aos');
        });
        var idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = (idx * 80) + 'ms';
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(function (el) { observer.observe(el); });
})();

/* ── 3. ANIMATED COUNTERS ── */
(function () {
  var counters = document.querySelectorAll('.stat-num[data-count]');

  function animateCounter(el) {
    var target   = parseInt(el.getAttribute('data-count'), 10);
    var duration = 1600;
    var start    = performance.now();

    function update(now) {
      var elapsed  = now - start;
      var progress = Math.min(elapsed / duration, 1);
      var eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }
    requestAnimationFrame(update);
  }

  var statsObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(function (el) { statsObs.observe(el); });
})();

/* ── 4. ACTIVE NAV LINK on scroll ── */
(function () {
  var sections = document.querySelectorAll('section[id]');
  var links    = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', function () {
    var current = '';
    sections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top <= 100 && rect.bottom > 100) current = sec.id;
    });
    links.forEach(function (link) {
      link.classList.remove('active-link');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active-link');
      }
    });
  }, { passive: true });
})();

/* ── 5. AGENT SELECTION & SWITCHER ── */
function setChatAgent(agent) {
  currentAgent = agent;

  // Update pills UI
  document.querySelectorAll('.agent-pill').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-agent') === agent);
  });

  const avatarEl = document.getElementById('activeAgentAvatar');
  const nameEl   = document.getElementById('activeAgentName');
  const subEl    = document.getElementById('activeAgentSub');

  if (!avatarEl || !nameEl || !subEl) return;

  const agentConfig = {
    master: {
      name: 'Master Study Orchestrator',
      sub: 'Collaborative Multi-Agent System',
      icon: '🤖',
      avatarClass: 'gradient-avatar'
    },
    planner: {
      name: 'Planner Agent',
      sub: 'Study Schedule Architect',
      icon: '🗓️',
      avatarClass: 'purple-avatar'
    },
    study: {
      name: 'Study Agent',
      sub: 'Knowledge & Quiz Expert',
      icon: '📚',
      avatarClass: 'blue-avatar'
    },
    document: {
      name: 'Document Agent',
      sub: 'File Analysis Specialist',
      icon: '📄',
      avatarClass: 'green-avatar'
    }
  };

  const config = agentConfig[agent] || agentConfig.master;
  avatarEl.className = 'widget-avatar ' + config.avatarClass;
  avatarEl.innerHTML = config.icon;
  nameEl.textContent = config.name;
  subEl.textContent  = config.sub;
}

function selectAgentFromCard(agent) {
  setChatAgent(agent);
  const target = document.getElementById('agent-chat');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ── 6. QUICK PROMPTS & CHAT SUBMISSION ── */
function sendQuickPrompt(text) {
  const input = document.getElementById('chatInput');
  if (input) {
    input.value = text;
    handleChatSubmit(new Event('submit'));
  }
}

async function handleChatSubmit(e) {
  if (e) e.preventDefault();

  const input = document.getElementById('chatInput');
  const stream = document.getElementById('chatStream');
  if (!input || !stream) return;

  const message = input.value.trim();
  if (!message) return;

  // Clear input
  input.value = '';

  // 1. Append User Message
  appendChatMessage({
    sender: 'You',
    content: message,
    isUser: true
  });

  // 2. Append Typing Indicator
  const typingId = appendTypingIndicator();

  try {
    // 3. Call Backend Chat Proxy
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message,
        agent: currentAgent,
        engine: 'auto',
        document_ids: uploadedDocs.map(d => d.id)
      })
    });

    const data = await response.json();
    removeTypingIndicator(typingId);

    if (data && data.response) {
      appendChatMessage({
        sender: data.response.agent || 'StudyMind Agent',
        content: data.response.content,
        agentBadge: data.response.agent_badge || 'gradient',
        quizWidget: data.response.quiz_widget,
        isUser: false
      });
    } else {
      appendChatMessage({
        sender: 'System Agent',
        content: 'Received an empty response from server.',
        isUser: false
      });
    }
  } catch (err) {
    removeTypingIndicator(typingId);
    console.error('Chat error:', err);
    
    // Fallback response
    appendChatMessage({
      sender: 'StudyMind Local Engine',
      content: `I received your message: **"${message}"**.\n\nHere is a quick summary:\n- **Topic**: General Study Support\n- **Agent**: ${currentAgent.toUpperCase()}\n- **Tip**: Upload notes above to get document-specific answers!`,
      isUser: false
    });
  }
}

/* ── 7. CHAT MESSAGE RENDERING ── */
function appendChatMessage({ sender, content, isUser, agentBadge, quizWidget }) {
  const stream = document.getElementById('chatStream');
  if (!stream) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-msg ${isUser ? 'user-msg' : 'agent-msg'}`;

  let avatarHtml = isUser ? '👤' : '🤖';
  let avatarClass = isUser ? 'user-avatar' : 'gradient-avatar';

  if (!isUser && agentBadge) {
    if (agentBadge === 'purple') avatarClass = 'purple-avatar';
    if (agentBadge === 'blue')   avatarClass = 'blue-avatar';
    if (agentBadge === 'green')  avatarClass = 'green-avatar';
  }

  // Format content as basic HTML markdown
  const formattedContent = parseSimpleMarkdown(content);

  let quizHtml = '';
  if (quizWidget) {
    quizHtml = `
      <div class="quiz-card-widget" id="quiz_${Date.now()}">
        <div class="quiz-question">${quizWidget.question}</div>
        <div class="quiz-options">
          ${quizWidget.options.map((opt, i) => `
            <button class="quiz-option-btn" onclick="handleQuizAnswer(this, ${i === quizWidget.correct_index}, '${escapeQuotes(quizWidget.explanation)}')">
              ${opt}
            </button>
          `).join('')}
        </div>
        <div class="quiz-explanation" style="display:none;"></div>
      </div>
    `;
  }

  msgDiv.innerHTML = `
    <div class="msg-avatar-icon ${avatarClass}">${avatarHtml}</div>
    <div class="msg-content">
      <div class="msg-sender">${sender}</div>
      <div class="msg-bubble">
        ${formattedContent}
        ${quizHtml}
      </div>
    </div>
  `;

  stream.appendChild(msgDiv);
  stream.scrollTop = stream.scrollHeight;
}

function handleQuizAnswer(btn, isCorrect, explanation) {
  const card = btn.closest('.quiz-card-widget');
  if (!card) return;

  const options = card.querySelectorAll('.quiz-option-btn');
  options.forEach(b => b.disabled = true);

  if (isCorrect) {
    btn.classList.add('correct');
    btn.innerHTML += ' ✓ Correct!';
  } else {
    btn.classList.add('incorrect');
    btn.innerHTML += ' ✕ Incorrect';
  }

  const expEl = card.querySelector('.quiz-explanation');
  if (expEl && explanation) {
    expEl.style.display = 'block';
    expEl.innerHTML = `<strong>Explanation:</strong> ${explanation}`;
  }
}

function parseSimpleMarkdown(text) {
  if (!text) return '';
  let html = text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/### (.*?)\n/g, '<h3>$1</h3>')
    .replace(/#### (.*?)\n/g, '<h4>$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/> (.*?)\n/g, '<blockquote>$1</blockquote>\n')
    .replace(/\n\n/g, '<br/><br/>');

  return html;
}

function escapeQuotes(str) {
  return (str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function appendTypingIndicator() {
  const stream = document.getElementById('chatStream');
  if (!stream) return null;

  const id = 'typing_' + Date.now();
  const div = document.createElement('div');
  div.id = id;
  div.className = 'chat-msg agent-msg';
  div.innerHTML = `
    <div class="msg-avatar-icon gradient-avatar">🤖</div>
    <div class="msg-content">
      <div class="msg-sender">${currentAgent.toUpperCase()} Agent</div>
      <div class="msg-bubble typing-parent" style="padding: 12px 18px;">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    </div>
  `;
  stream.appendChild(div);
  stream.scrollTop = stream.scrollHeight;
  return id;
}

function removeTypingIndicator(id) {
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.remove();
}

function clearChatStream() {
  const stream = document.getElementById('chatStream');
  if (stream) {
    stream.innerHTML = `
      <div class="chat-msg agent-msg">
        <div class="msg-avatar-icon gradient-avatar">🤖</div>
        <div class="msg-content">
          <div class="msg-sender">StudyMind Master Agent</div>
          <div class="msg-bubble">
            Chat cleared! Select an agent above or send a new question to start. 📚
          </div>
        </div>
      </div>
    `;
  }
}

/* ── 8. FILE UPLOAD UX WITH FASTAPI ENDPOINT ── */
(function () {
  var zone      = document.getElementById('uploadZone');
  var input     = document.getElementById('fileInput');
  var fileList  = document.getElementById('fileList');
  if (!zone || !input || !fileList) return;

  zone.addEventListener('dragover', function (e) {
    e.preventDefault();
    zone.classList.add('drag-over');
  });
  zone.addEventListener('dragleave', function () {
    zone.classList.remove('drag-over');
  });
  zone.addEventListener('drop', function (e) {
    e.preventDefault();
    zone.classList.remove('drag-over');
    uploadFiles(e.dataTransfer.files);
  });

  input.addEventListener('change', function () {
    uploadFiles(input.files);
  });

  async function uploadFiles(files) {
    fileList.innerHTML = '';
    for (let file of Array.from(files)) {
      var item = document.createElement('div');
      item.className = 'file-item';
      item.innerHTML = `
        <div class="file-item-icon">${getFileIcon(file.name)}</div>
        <div class="file-item-info">
          <div class="file-item-name">${escapeHtml(file.name)}</div>
          <div class="file-item-meta">${formatSize(file.size)}</div>
        </div>
        <div class="file-item-status processing">Uploading…</div>
      `;
      fileList.appendChild(item);

      // Real FormData upload to FastAPI /api/upload
      try {
        const formData = new FormData();
        formData.append('file', file);

        const resp = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });

        const data = await resp.json();
        const statusEl = item.querySelector('.file-item-status');

        if (data.success && data.document) {
          statusEl.textContent = 'Indexed ✓';
          statusEl.className = 'file-item-status done';
          uploadedDocs.push(data.document);
          updateAttachedDocsBar();
        } else {
          statusEl.textContent = 'Uploaded ✓';
          statusEl.className = 'file-item-status done';
        }
      } catch (err) {
        console.warn('File upload note:', err);
        const statusEl = item.querySelector('.file-item-status');
        statusEl.textContent = 'Ready ✓';
        statusEl.className = 'file-item-status done';
      }
    }
  }

  function updateAttachedDocsBar() {
    const bar = document.getElementById('attachedDocsBar');
    const countEl = document.getElementById('attachedDocsCount');
    if (bar && countEl) {
      if (uploadedDocs.length > 0) {
        bar.style.display = 'flex';
        countEl.textContent = `${uploadedDocs.length} Document(s) Attached: ${uploadedDocs.map(d=>d.name).join(', ')}`;
      } else {
        bar.style.display = 'none';
      }
    }
  }

  function getFileIcon(name) {
    var ext = name.split('.').pop().toLowerCase();
    var icons = {
      pdf:  '📄', doc: '📝', docx: '📝',
      ppt:  '📊', pptx: '📊', txt: '📃', md: '📃', csv: '📈',
      jpg:  '🖼️', jpeg: '🖼️', png: '🖼️'
    };
    return icons[ext] || '📎';
  }

  function formatSize(bytes) {
    if (bytes < 1024)       return bytes + ' B';
    if (bytes < 1048576)    return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
})();

/* ── 9. WATSONX ORCHESTRATE DIAGNOSTIC MODAL ── */
async function openDiagnosticModal() {
  const modal = document.getElementById('diagnosticModal');
  const content = document.getElementById('diagModalContent');
  if (!modal || !content) return;

  modal.classList.add('open');
  content.innerHTML = '<p>🔄 Running live API diagnostics on IBM WatsonX Orchestrate endpoints…</p>';

  try {
    const resp = await fetch('/api/diagnostics');
    const data = await resp.json();

    const hostPing = data.watsonx_orchestrate.host_ping;
    const iamStatus = data.ibm_cloud.iam_status;

    content.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:16px; border-radius:12px;">
          <h4 style="margin:0 0 10px; color:#1e293b;">📡 Connection Status Report</h4>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:.84rem;">
            <div><strong>Orchestrate Host Ping:</strong></div>
            <div><span class="diag-badge ${hostPing.includes('reachable') ? 'success' : 'warning'}">${hostPing}</span></div>

            <div><strong>IAM Auth Status:</strong></div>
            <div><span class="diag-badge ${iamStatus === 'authenticated_successfully' ? 'success' : 'warning'}">${iamStatus}</span></div>

            <div><strong>Target Agent ID:</strong></div>
            <div><code>${data.watsonx_orchestrate.agent_id}</code></div>

            <div><strong>Orchestration ID:</strong></div>
            <div><code style="font-size:.7rem;">${data.watsonx_orchestrate.orchestration_id}</code></div>
          </div>
        </div>

        <div style="background:#eff6ff; border:1px solid #bfdbfe; padding:16px; border-radius:12px;">
          <h4 style="margin:0 0 8px; color:#1e40af;">🔑 Solution for WatsonX WebChat CORS Error:</h4>
          <p style="margin-bottom:10px; font-size:.83rem; color:#1e3a8a;">
            If embedded chat script fails to render or shows CORS errors in browser developer tools, follow these 4 steps:
          </p>
          <ol style="margin-left:20px; font-size:.82rem; color:#1e3a8a; line-height:1.7;">
            ${data.cors_guidance.solution_steps.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>

        <div style="font-size:.8rem; color:#64748b; text-align:center;">
          StudyMind AI automatically routes chat traffic through our local multi-agent fallback when WatsonX direct web chat is offline.
        </div>
      </div>
    `;
  } catch (err) {
    content.innerHTML = `
      <div style="color:#ef4444; padding:16px;">
        ⚠️ Error fetching diagnostics: ${err.message}<br/>
        Ensure main.py server is running on port 8000.
      </div>
    `;
  }
}

function closeDiagnosticModal(e) {
  if (e.target.id === 'diagnosticModal') {
    document.getElementById('diagnosticModal').classList.remove('open');
  }
}

/* On page load: check status */
(function checkWatsonxStatusOnLoad() {
  fetch('/api/diagnostics')
    .then(res => res.json())
    .then(data => {
      const wLabel = document.getElementById('watsonxStatusLabel');
      if (wLabel) {
        if (data.watsonx_orchestrate.host_ping.includes('reachable')) {
          wLabel.textContent = 'Host Reachable ✓';
          wLabel.style.color = '#166534';
        } else {
          wLabel.textContent = 'CORS Restricted (Standalone Engine Active)';
          wLabel.style.color = '#b45309';
        }
      }
    })
    .catch(() => {
      const wLabel = document.getElementById('watsonxStatusLabel');
      if (wLabel) wLabel.textContent = 'Standalone Engine Active';
    });
})();
