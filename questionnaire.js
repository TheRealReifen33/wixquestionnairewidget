// ============================================================
// עץ ההחלטות — ערוך את השאלות, התשובות והסקשנים לפי האתר שלך
// ============================================================
const TREE = {
  start: {
    question: "מה מטרת הביקור שלך היום?",
    answers: [
      { label: "אני רוצה ללמוד עוד על המוצר",   next: "q2a" },
      { label: "אני מחפש/ת פתרון לבעיה ספציפית", next: "q2b" },
      { label: "אני כבר לקוח/ה ורוצה תמיכה",    next: "q2c" },
    ]
  },

  q2a: {
    question: "מה מעניין אותך יותר?",
    answers: [
      { label: "תכונות ויכולות",  next: "q3a" },
      { label: "מחירים ותוכניות", next: "q3b" },
    ]
  },

  q2b: {
    question: "באיזה תחום הבעיה?",
    answers: [
      { label: "ניהול זמן",    next: "q3c" },
      { label: "תקשורת צוות", next: "q3d" },
      { label: "עלויות",       next: "q3b" },
    ]
  },

  q2c: {
    question: "במה נוכל לעזור לך?",
    answers: [
      { label: "שאלות טכניות", next: "q3e" },
      { label: "חשבון והחיוב", next: "q3b" },
    ]
  },

  q3a: {
    question: "לאיזה גודל צוות/עסק?",
    answers: [
      { label: "אני לבד / פרילנסר", next: "result_solo"  },
      { label: "צוות קטן (2–10)",   next: "result_team"  },
      { label: "חברה גדולה",         next: "result_enterprise" },
    ]
  },

  q3b: {
    question: "מה התקציב החודשי המשוער?",
    answers: [
      { label: "עד 100 ₪",     next: "result_basic"  },
      { label: "100–500 ₪",    next: "result_pro"    },
      { label: "מעל 500 ₪",   next: "result_enterprise" },
    ]
  },

  q3c: {
    question: "כמה חשוב לך אוטומציה של תהליכים?",
    answers: [
      { label: "חשוב מאוד",    next: "result_pro"  },
      { label: "לא כל כך",     next: "result_basic" },
    ]
  },

  q3d: {
    question: "כמה אנשים בצוות?",
    answers: [
      { label: "עד 5",   next: "result_team"       },
      { label: "מעל 5",  next: "result_enterprise" },
    ]
  },

  q3e: {
    question: "באיזה אזור טכני?",
    answers: [
      { label: "API ואינטגרציות", next: "result_enterprise" },
      { label: "הגדרות בסיסיות", next: "result_basic"      },
    ]
  },

  // ============================================================
  // תוצאות — החלף את ה-section ב-ID האמיתי של הסקשן ב-Wix
  // לדוגמה: "#comp-abc123" (מצא ב-Inspector של ה-Editor)
  // ============================================================
  result_solo:       { section: "#SECTION_SOLO"       },
  result_team:       { section: "#SECTION_TEAM"       },
  result_enterprise: { section: "#SECTION_ENTERPRISE" },
  result_basic:      { section: "#SECTION_BASIC"      },
  result_pro:        { section: "#SECTION_PRO"        },
};

// ============================================================

class QuizWidget extends HTMLElement {
  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._step = 0;
    this._render();
    this._bindEvents();
  }

  _render() {
    this._shadow.innerHTML = `
      <style>
        :host {
          display: block;
          width: 0;
          height: 0;
          overflow: visible;
        }

        .overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          z-index: 99999;
          align-items: center;
          justify-content: center;
        }
        .overlay.open {
          display: flex;
        }

        .card {
          background: #ffffff;
          border-radius: 16px;
          padding: 40px 36px 36px;
          max-width: 500px;
          width: 92%;
          position: relative;
          box-shadow: 0 12px 48px rgba(0, 0, 0, 0.22);
          direction: rtl;
          animation: slideUp 0.22s ease;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0);    }
        }

        .close-btn {
          position: absolute;
          top: 14px;
          left: 16px;
          background: none;
          border: none;
          font-size: 20px;
          line-height: 1;
          cursor: pointer;
          color: #aaa;
          padding: 4px;
        }
        .close-btn:hover { color: #333; }

        .step-label {
          font-size: 12px;
          color: #aaa;
          margin-bottom: 20px;
          letter-spacing: 0.5px;
        }

        .question {
          font-size: 20px;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.45;
          margin-bottom: 28px;
        }

        .answers {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .answer-btn {
          padding: 13px 18px;
          border: 2px solid #e4e4e4;
          border-radius: 10px;
          background: #ffffff;
          text-align: right;
          font-size: 15px;
          color: #1a1a1a;
          cursor: pointer;
          transition: border-color 0.15s, background 0.15s, color 0.15s;
          font-family: inherit;
        }
        .answer-btn:hover {
          border-color: #4a90d9;
          background: #f0f7ff;
          color: #1a5fa8;
        }
        .answer-btn:active {
          background: #daeeff;
        }
      </style>

      <div class="overlay" id="overlay">
        <div class="card">
          <button class="close-btn" id="closeBtn" title="סגור">✕</button>
          <div class="step-label" id="stepLabel"></div>
          <div class="question" id="question"></div>
          <div class="answers" id="answers"></div>
        </div>
      </div>
    `;
  }

  _bindEvents() {
    window.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'open-quiz') {
        this._open();
      }
    });

    this._shadow.getElementById('closeBtn').addEventListener('click', () => this._close());

    this._shadow.getElementById('overlay').addEventListener('click', (e) => {
      if (e.target === this._shadow.getElementById('overlay')) this._close();
    });
  }

  _open() {
    this._step = 0;
    this._showNode('start');
    this._shadow.getElementById('overlay').classList.add('open');
  }

  _close() {
    this._shadow.getElementById('overlay').classList.remove('open');
  }

  _showNode(nodeId) {
    const node = TREE[nodeId];
    if (!node) return;

    if (node.section) {
      this._close();
      window.parent.postMessage({ type: 'quiz-done', section: node.section }, '*');
      return;
    }

    this._step += 1;
    this._shadow.getElementById('stepLabel').textContent = `שאלה ${this._step}`;
    this._shadow.getElementById('question').textContent = node.question;

    const answersEl = this._shadow.getElementById('answers');
    answersEl.innerHTML = '';

    node.answers.forEach((answer) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.textContent = answer.label;
      btn.addEventListener('click', () => this._showNode(answer.next));
      answersEl.appendChild(btn);
    });
  }
}

customElements.define('quiz-widget', QuizWidget);
