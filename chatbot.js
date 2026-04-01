/* =====================================================
   CAREERPATH — AI CHATBOT ENGINE v2
   Dynamic toggle, INR salaries
   ===================================================== */

const KB = {
  greet:      ['hi','hello','hey','good morning','good evening','howdy','namaste'],
  salary:     ['salary','pay','earn','income','money','wage','compensation','how much','rupee','inr','lakh','crore'],
  tech:       ['software','developer','engineer','coding','programming','tech','it','data science','machine learning','ai','python','javascript','cloud'],
  skills:     ['skills','learn','courses','certifications','training','upskill','study','course'],
  switch:     ['switch','change','transition','pivot','career change','new career','different job'],
  best:       ['best','top','highest','popular','trending','2025','demand','in demand'],
  resume:     ['resume','cv','portfolio','interview','job application','cover letter'],
  design:     ['design','ux','ui','graphic','creative','figma'],
  business:   ['business','marketing','management','mba','finance','accounting','product manager'],
  health:     ['doctor','nurse','medical','healthcare','hospital','biotech','health','physio'],
  education:  ['teacher','education','professor','school','edtech','learning'],
  assessment: ['assessment','test','quiz','personality','strength','match','find career'],
  roadmap:    ['roadmap','plan','steps','path','guide','how to','strategy'],
  india:      ['india','mumbai','bangalore','bengaluru','delhi','hyderabad','pune','chennai','indian job'],
  worry:      ["scared","worried","anxious","lost","confused","help","stuck","overwhelmed","don't know","dont know"]
};

const RESP = {
  greet: [
    "👋 Namaste! I'm your CareerPath AI Advisor. Ask me about careers, Indian salaries, skills roadmaps, or how to make a career switch — I'm here 24/7!",
    "Hi there! 🚀 Ready to explore your career potential? Ask me anything about salaries in India, in-demand careers for 2025, or how to build your skills!"
  ],

  salary: `💰 <strong>2025 Salary Benchmarks in India (Annual CTC)</strong><br><br>
<strong>Technology</strong><br>
• Software Engineer: ₹8L–₹40L<br>
• AI/ML Engineer: ₹12L–₹55L<br>
• Data Scientist: ₹8L–₹32L<br>
• Cloud Architect: ₹18L–₹60L<br>
• Cybersecurity Analyst: ₹8L–₹32L<br><br>
<strong>Design</strong><br>
• UX/UI Designer: ₹6L–₹28L<br>
• Product Designer: ₹8L–₹32L<br><br>
<strong>Business</strong><br>
• Product Manager: ₹12L–₹55L<br>
• Marketing Manager: ₹7L–₹26L<br>
• CA / Financial Analyst: ₹7L–₹30L<br>
• Management Consultant: ₹12L–₹50L<br><br>
💡 Salaries vary by city (Bangalore/Mumbai pay 20–40% more), company size & experience. FAANG companies pay 2–4x market rate!`,

  tech: `💻 <strong>Top Tech Careers in India for 2025</strong><br><br>
🔥 <strong>Hottest right now:</strong><br>
• AI/ML Engineer — ₹12L–₹55L, 400% growth<br>
• Cloud Architect — ₹18L–₹60L, critical shortage<br>
• Full Stack Developer — ₹7L–₹35L, always in demand<br>
• DevOps Engineer — ₹10L–₹38L, essential everywhere<br>
• Cybersecurity Analyst — ₹8L–₹32L, every company needs one<br><br>
📈 <strong>Why Tech in India?</strong><br>
• Bangalore, Hyderabad, Pune are global tech hubs<br>
• Remote work for US companies pays in dollars<br>
• Fast growth from ₹8L to ₹30L+ in 5 years<br><br>
Try our <strong>AI Assessment</strong> to find your best tech fit!`,

  skills: `🎓 <strong>Top Skills to Master for India 2025</strong><br><br>
<strong>High-Value Technical Skills</strong><br>
• Python & AI/ML (TensorFlow, PyTorch, LangChain)<br>
• Cloud: AWS, GCP, Azure certifications<br>
• Generative AI & LLM engineering<br>
• React/Next.js + Node.js full stack<br>
• SQL + dbt + Snowflake for data<br><br>
<strong>Business Skills (Equally Valuable)</strong><br>
• Product thinking & problem framing<br>
• Clear communication & stakeholder management<br>
• Data-driven decision making<br><br>
<strong>Where to Learn (Free & Affordable)</strong><br>
📚 Coursera, NPTEL (IIT courses), Kaggle, freeCodeCamp<br>
🏆 Google, AWS, Microsoft certifications (₹8k–₹25k)<br>
🇮🇳 Great Learning, UpGrad, Physics Wallah Tech<br><br>
Check our <strong>Resources page</strong> for curated lists!`,

  switch: `🔄 <strong>Career Switching in India — Step by Step</strong><br><br>
<strong>Weeks 1–2: Self-Assessment</strong><br>
Identify transferable skills — most cross industries!<br><br>
<strong>Weeks 2–4: Research</strong><br>
Explore target roles. Use our AI Assessment.<br><br>
<strong>Month 1–3: Skill Gaps</strong><br>
Take focused courses (UpGrad, Coursera, NPTEL).<br><br>
<strong>Month 2–4: Build Portfolio</strong><br>
Side projects, freelancing, or certifications.<br><br>
<strong>Month 3–6: Network & Apply</strong><br>
LinkedIn, Naukri, Instahyre & referrals work best.<br><br>
🎯 Try our <strong>Career Roadmap</strong> for a personalised switch plan!`,

  best: `🏆 <strong>Most In-Demand Careers in India for 2025</strong><br><br>
1. 🤖 AI/ML Engineer — Explosive demand at all companies<br>
2. ☁️ Cloud Architect — Critical shortage, highest pay<br>
3. 🔒 Cybersecurity Specialist — Every company needs one<br>
4. 📊 Data Scientist — Data-driven India is booming<br>
5. 💼 Product Manager — FinTech & SaaS driving demand<br>
6. 🎨 UX Designer — As India goes digital, UX is essential<br>
7. 🏥 Healthcare Tech — Fastest growing sector post-COVID<br>
8. 🌱 Sustainability Analyst — ESG mandates driving jobs<br>
9. 📲 Growth/Digital Marketer — D2C India explosion<br>
10. 💰 Investment Banker — PE/VC India is booming<br><br>
All have excellent salaries and strong prospects. Ask about any!`,

  resume: `📄 <strong>Resume & Interview Tips for India 2025</strong><br><br>
<strong>Resume Essentials</strong><br>
• 1–2 pages max (1 page for <3 years experience)<br>
• Use action verbs: Led, Built, Reduced, Increased<br>
• Quantify: "Grew revenue by ₹50L" or "Reduced latency 40%"<br>
• ATS-optimise with job description keywords<br>
• Save as PDF; use clean formatting (no tables/graphics)<br><br>
<strong>Indian Job Market Tips</strong><br>
• LinkedIn is increasingly powerful in India<br>
• CGPA matters less after 2 years of experience<br>
• Referrals get 5x more callbacks than cold applications<br>
• Salary negotiation: always counter-offer by 15–25%<br><br>
<strong>Interview Prep</strong><br>
• Research the company deeply first<br>
• Use STAR method for behavioural questions<br>
• Prepare salary expectations in advance<br>
• Ask about growth paths, not just role details<br><br>
You've got this! 💪`,

  design: `🎨 <strong>Design Careers in India</strong><br><br>
<strong>UX/UI Design</strong><br>
₹6L–₹28L | Remote-friendly | Figma essential<br>
Entry path: Google UX Certificate or bootcamp (6–12 months)<br><br>
<strong>Product Design</strong><br>
₹8L–₹32L | Very high demand at startups<br><br>
<strong>Graphic Design</strong><br>
₹3L–₹12L | Great freelance potential<br><br>
<strong>Motion Design</strong><br>
₹5L–₹20L | Growing fast with video content boom<br><br>
Design is 100% portfolio-driven. Start building projects today!<br>
Behance & Dribbble are your best portfolios in India.`,

  business: `📊 <strong>Business & Finance Careers in India</strong><br><br>
<strong>Top Paths with Salaries</strong><br>
• Product Manager: ₹12L–₹55L (booming in SaaS & FinTech)<br>
• Management Consultant: ₹12L–₹50L (Big 4 & boutiques)<br>
• Investment Banker: ₹14L–₹80L (IBs & PE firms)<br>
• CA: ₹7L–₹30L (gold standard in India)<br>
• MBA IIM: ₹20L–₹60L+ starting CTC<br>
• Marketing Manager: ₹7L–₹26L<br><br>
<strong>Key Skills</strong><br>
• Excel & financial modelling<br>
• Data analysis & PowerPoint storytelling<br>
• Strategic thinking & communication<br><br>
💡 An IIM MBA can boost earnings by 3–5x!`,

  health: `🏥 <strong>Healthcare Careers in India — Stable & Growing</strong><br><br>
<strong>High-Demand Roles</strong><br>
• Medical Doctor (MBBS+PG): ₹8L–₹60L<br>
• Healthcare Data Analyst: ₹7L–₹24L<br>
• Biomedical Engineer: ₹6L–₹24L<br>
• Physiotherapist: ₹4L–₹14L<br>
• Clinical Psychologist: ₹5L–₹18L<br><br>
<strong>Emerging Areas (2025)</strong><br>
• Digital Health & Telemedicine (Practo, mFine)<br>
• AI in diagnostics (Niramai, Qure.ai)<br>
• Ayurveda + technology integration<br><br>
Healthcare combines meaningful work with job security in India!`,

  education: `📚 <strong>Education & EdTech Careers in India</strong><br><br>
<strong>EdTech Ecosystem</strong><br>
• Instructional Designer: ₹5L–₹14L<br>
• EdTech Product Manager: ₹12L–₹35L<br>
• Corporate Trainer (L&D): ₹5L–₹18L<br>
• Online Tutor / Content Creator: ₹3L–₹15L+<br><br>
<strong>India-Specific Growth</strong><br>
• BYJU's, Unacademy, PhysicsWallah ecosystem<br>
• K12 content creation booming<br>
• Vernacular education apps growing fast<br><br>
If you love teaching but want tech exposure — EdTech is perfect!`,

  india: `🇮🇳 <strong>Top Career Hubs in India</strong><br><br>
<strong>Bangalore</strong> — Tech, AI, SaaS, Gaming. India's Silicon Valley<br>
<strong>Mumbai</strong> — Finance, Media, FMCG, Investment Banking<br>
<strong>Delhi NCR</strong> — Consulting, Policy, Govt Tech, Manufacturing<br>
<strong>Hyderabad</strong> — Tech, Pharma, Biotech, Cloud<br>
<strong>Pune</strong> — Automotive tech, IT, Manufacturing<br>
<strong>Chennai</strong> — Automobile, Manufacturing, IT<br><br>
<strong>Remote Opportunities</strong><br>
Many Indians work for US/European companies remotely, earning in dollars or euros — this is increasingly common and can be 3–5x India market rate!`,

  assessment: `🧠 <strong>About Our Career Assessment</strong><br><br>
<strong>What We Analyse</strong><br>
• Personality & work style preferences<br>
• Skills and interest mapping<br>
• Career values & lifestyle alignment<br>
• Environment preferences<br><br>
<strong>What You Get</strong><br>
• Top 4 career matches with fit scores<br>
• Salaries in Indian Rupees (₹)<br>
• Personalised roadmap recommendation<br><br>
⏱ Takes only 5 minutes. Completely free.<br>
Results are based on your unique responses — no two results are the same!<br><br>
→ Head to <strong>AI Assessment</strong> in the nav to start now!`,

  roadmap: `🗺️ <strong>How Our Career Roadmaps Work</strong><br><br>
<strong>Every Roadmap Includes</strong><br>
• 4 clear phases with monthly milestones<br>
• Skills to develop with free resources<br>
• Certifications to earn<br>
• Portfolio projects to build<br>
• Indian salary benchmarks per role<br><br>
<strong>Available Roadmaps (26+)</strong><br>
💻 Software Engineer • 📊 Data Scientist • 🎨 UX Designer<br>
🤖 AI/ML Engineer • ☁️ Cloud Architect • 🔒 Cybersecurity<br>
💼 CA • ⚖️ Corporate Lawyer • 🏛️ Architect • 👨‍⚕️ Doctor<br>
🚀 Entrepreneur • 🌱 Sustainability • and many more!<br><br>
Visit the <strong>Roadmap page</strong> and search for any career!`,

  worry: `💙 <strong>It's okay to feel uncertain — most people do.</strong><br><br>
What I want you to know:<br>
• Career paths are rarely linear — most successful Indians pivot 2–3 times<br>
• Your skills are far more transferable than you think<br>
• India's economy is growing — opportunities are abundant<br>
• Small, consistent steps lead to big transformations<br><br>
<strong>Right now, try this:</strong><br>
1. Take a slow breath 🌬️<br>
2. Write down 3 things you genuinely enjoy doing<br>
3. Take our free 5-minute AI Assessment<br>
4. Ask me anything — I'm here without judgement 💛<br><br>
Every expert was once a complete beginner. <strong>You've got this.</strong>`,

  default: [
    "That's a great question! Could you tell me a bit more? For example — are you looking for salary info in India, exploring a specific career, or planning a switch?",
    "I'd love to help! You can ask me about:<br>• 💰 Indian salary benchmarks<br>• 💻 In-demand careers for 2025<br>• 🔄 How to switch careers<br>• 📄 Resume & interview tips<br>• 🗺️ Building a career roadmap<br><br>What would you like to explore?",
    "Interesting question! Tell me more about your current situation and goals — I want to give you the most useful advice for your career in India. 😊"
  ]
};

let defIdx = 0;
let chatIsOpen = false;

function updateFabState() {
  const fab = document.getElementById('chatFab');
  if (!fab) return;
  if (chatIsOpen) {
    fab.classList.add('chat-open');
    fab.title = 'Close chat';
  } else {
    fab.classList.remove('chat-open');
    fab.title = 'Open AI Advisor';
  }
}

window.openChatbot = () => {
  const win = document.getElementById('chatWin');
  if (!win) return;
  if (chatIsOpen) {
    win.classList.remove('open');
    chatIsOpen = false;
  } else {
    win.classList.add('open');
    chatIsOpen = true;
    setTimeout(() => document.getElementById('chatIn')?.focus(), 350);
  }
  updateFabState();
};

window.closeChatbot = () => {
  document.getElementById('chatWin')?.classList.remove('open');
  chatIsOpen = false;
  updateFabState();
};

window.sendQ = (text) => {
  const qr = document.getElementById('qreplies');
  if (qr) qr.style.display = 'none';
  addUser(text);
  respond(text);
};

window.sendMsg = () => {
  const inp = document.getElementById('chatIn');
  const txt = inp?.value.trim();
  if (!txt) return;
  inp.value = '';
  addUser(txt);
  respond(txt);
};

document.getElementById('chatIn')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') window.sendMsg();
});

function addUser(text) {
  const msgs = document.getElementById('chatMsgs');
  const d = document.createElement('div');
  d.className = 'cmsg usr';
  d.innerHTML = `<div class="cbubble">${esc(text)}</div>`;
  msgs.appendChild(d);
  scrollChat();
}

function addBot(html) {
  const msgs = document.getElementById('chatMsgs');
  const d = document.createElement('div');
  d.className = 'cmsg bot';
  d.innerHTML = `<div class="cbubble">${html}</div>`;
  msgs.appendChild(d);
  scrollChat();
}

function showTyping() {
  const msgs = document.getElementById('chatMsgs');
  const d = document.createElement('div');
  d.className = 'cmsg bot typing';
  d.id = 'typingInd';
  d.innerHTML = `<div class="cbubble"><div class="tdots"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div></div>`;
  msgs.appendChild(d);
  scrollChat();
}

function hideTyping() {
  document.getElementById('typingInd')?.remove();
}

function scrollChat() {
  const msgs = document.getElementById('chatMsgs');
  if (msgs) setTimeout(() => msgs.scrollTop = msgs.scrollHeight, 60);
}

function esc(t) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(t));
  return d.innerHTML;
}

function classify(text) {
  const l = text.toLowerCase();
  for (const [intent, kws] of Object.entries(KB)) {
    if (kws.some(k => l.includes(k))) return intent;
  }
  return 'default';
}

function getResp(intent) {
  const r = RESP[intent];
  if (!r) {
    const d = RESP.default;
    return d[defIdx++ % d.length];
  }
  if (Array.isArray(r)) return r[Math.floor(Math.random() * r.length)];
  return r;
}

function respond(userText) {
  showTyping();
  const delay = 700 + Math.random() * 700;
  setTimeout(() => {
    hideTyping();
    const intent = classify(userText);
    addBot(getResp(intent));
  }, delay);
}
