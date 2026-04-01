const supabaseUrl = "https://bprcxaxdsohayjhkstpg.supabase.co";
const supabaseKey = "sb_publishable_Rj3EKWmfe0kzEiETHizuYw_BXpPQ9pO";
let supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (
    typeof window === "undefined" ||
    !window.supabase ||
    typeof window.supabase.createClient !== "function"
  ) {
    return null;
  }

  supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
  console.log("Supabase ready");
  return supabaseClient;
}

function requireSupabase() {
  const client = getSupabaseClient();
  if (client) return client;

  console.warn("Supabase script not loaded; auth API helpers are disabled.");
  return null;
}

function normalizeAuthError(error, context = "auth") {
  const rawMessage =
    error?.message ||
    error?.error_description ||
    error?.msg ||
    "";
  const message = String(rawMessage).toLowerCase();

  if (message.includes("email rate limit exceeded")) {
    return {
      message:
        "Too many signup emails were sent from Supabase. For a live demo, disable email confirmation or connect custom SMTP in Supabase."
    };
  }

  if (context === "signup" && message.includes("user already registered")) {
    return { message: "This email is already registered. Please sign in instead." };
  }

  if (context === "login" && message.includes("invalid login credentials")) {
    return { message: "Invalid email or password." };
  }

  return {
    message: rawMessage || "Something went wrong. Please try again."
  };
}

function buildCurrentUser(profile = {}, authUser = {}) {
  const email = profile.email || authUser.email || "";
  const firstName = profile.firstName || profile.name?.split(" ")[0] || "User";
  const lastName =
    profile.lastName ||
    profile.name?.split(" ").slice(1).join(" ") ||
    "";

  return {
    firstName,
    lastName,
    email,
    status: profile.status || "Member",
    joined: profile.joined || authUser.created_at || new Date().toISOString(),
    supabaseUserId: authUser.id || null
  };
}

function setCurrentUser(profile = {}, authUser = {}) {
  const currentUser = buildCurrentUser(profile, authUser);
  localStorage.setItem("cp_current", JSON.stringify(currentUser));
  return currentUser;
}

async function signOutCurrentUser() {
  const client = getSupabaseClient();
  if (client) {
    await client.auth.signOut();
  }
  localStorage.removeItem("cp_current");
}

async function updatePassword(newPassword) {
  const client = requireSupabase();
  if (!client) {
    return { data: null, error: { message: "Supabase is not available on this page." } };
  }

  const { data, error } = await client.auth.updateUser({
    password: newPassword
  });

  return { data, error };
}

function handleSignup() {
  const email = document.getElementById("email")?.value || "";
  const password = document.getElementById("password")?.value || "";

  signUp(email, password);
}

function handleLogin() {
  const email = document.getElementById("email")?.value || "";
  const password = document.getElementById("password")?.value || "";

  login(email, password);
}

async function signUp(email, password) {
  const client = requireSupabase();
  if (!client) {
    return { data: null, error: { message: "Supabase is not available on this page." } };
  }

  console.log("Trying signup...");

  try {
    const { data, error } = await client.auth.signUp({
      email: email,
      password: password
    });

    const normalizedError = error ? normalizeAuthError(error, "signup") : null;
    console.log("RESULT:", data, normalizedError || error);
    return { data, error: normalizedError };
  } catch (error) {
    console.error("SIGNUP FETCH ERROR:", error);
    return {
      data: null,
      error: normalizeAuthError(error, "signup")
    };
  }
}

async function login(email, password) {
  const client = requireSupabase();
  if (!client) {
    return { data: null, error: { message: "Supabase is not available on this page." } };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email,
      password: password
    });

    const normalizedError = error ? normalizeAuthError(error, "login") : null;
    console.log("LOGIN:", data, normalizedError || error);
    return { data, error: normalizedError };
  } catch (error) {
    console.error("LOGIN FETCH ERROR:", error);
    return {
      data: null,
      error: normalizeAuthError(error, "login")
    };
  }
}
async function saveUser(name, email) {
  const client = requireSupabase();
  if (!client) {
    return { data: null, error: { message: "Supabase is not available on this page." } };
  }

  try {
    const { data, error } = await client
      .from('users_data')
      .insert([{ name: name, email: email }]);

    console.log("DB:", data, error);
    return { data, error };
  } catch (error) {
    console.error("DB FETCH ERROR:", error);
    return {
      data: null,
      error: {
        message: error?.message || "Could not save user data to Supabase."
      }
    };
  }
}
const savedTheme = localStorage.getItem('cp_theme') || 'light';
if (savedTheme === 'dark') document.body.classList.add('dark');


window.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    toggle.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      const isDark = document.body.classList.contains('dark');
      localStorage.setItem('cp_theme', isDark ? 'dark' : 'light');
      toggle.textContent = isDark ? '☀️' : '🌙';
    });
  }

  // ---------- USER AUTH NAV ----------
  const user = JSON.parse(localStorage.getItem('cp_current') || 'null');
  const navLinks = document.querySelector('.nav-links');
  if (navLinks && user) {
    const li = document.createElement('li');
    li.innerHTML = `<a href="profile.html" class="nav-user" style="display:flex;align-items:center;gap:7px"><span class="nav-avatar">${user.firstName[0]}${user.lastName[0]}</span>${user.firstName}</a>`;
    navLinks.appendChild(li);
    // Hide sign in button, show sign out
    const loginBtn = document.getElementById('navLoginBtn');
    const logoutBtn = document.getElementById('navLogoutBtn');
    const mobileLoginBtn = document.getElementById('mobLoginBtn');
    const mobileProfileBtn = document.getElementById('mobProfileBtn');
    const mobileLogoutBtn = document.getElementById('mobLogoutBtn');
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'block';
    if (mobileLoginBtn) mobileLoginBtn.style.display = 'none';
    if (mobileProfileBtn) mobileProfileBtn.style.display = 'block';
    if (mobileLogoutBtn) mobileLogoutBtn.style.display = 'block';
  } else {
    const mobileLoginBtn = document.getElementById('mobLoginBtn');
    const mobileProfileBtn = document.getElementById('mobProfileBtn');
    const mobileLogoutBtn = document.getElementById('mobLogoutBtn');
    if (mobileLoginBtn) mobileLoginBtn.style.display = 'block';
    if (mobileProfileBtn) mobileProfileBtn.style.display = 'none';
    if (mobileLogoutBtn) mobileLogoutBtn.style.display = 'none';
  }

  // Welcome greeting on homepage
  const welcomeEl = document.getElementById('heroWelcome');
  if (welcomeEl && user) {
    welcomeEl.textContent = `Welcome back, ${user.firstName}! 👋`;
    welcomeEl.style.display = 'block';
  }

  // Logout buttons
  document.querySelectorAll('.do-logout').forEach(btn => {
    btn.addEventListener('click', async () => {
      await signOutCurrentUser();
      window.location.href = 'index.html';
    });
  });
});

window.careerPathAuth = {
  login,
  saveUser,
  setCurrentUser,
  signOutCurrentUser,
  signUp,
  updatePassword
};

// ---------- LOADER ----------
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader')?.classList.add('out'), 1700);
});

// ---------- NAVBAR ----------
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav?.classList.toggle('scrolled', scrollY > 30));

// ---------- HAMBURGER ----------
const ham     = document.getElementById('ham');
const mobMenu = document.getElementById('mobMenu');
const mobCl   = document.getElementById('mobClose');
ham?.addEventListener('click', () => mobMenu?.classList.add('open'));
mobCl?.addEventListener('click', () => mobMenu?.classList.remove('open'));

// ---------- REVEAL ON SCROLL (ROBUST FIX) ----------
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); revObs.unobserve(e.target); } });
}, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

function initReveal() {
  document.querySelectorAll('.reveal').forEach(el => {
    // Immediately show elements already in viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('vis');
    } else {
      revObs.observe(el);
    }
  });
}
initReveal();
// Re-run on any dynamic content
window.addEventListener('load', initReveal);

// ---------- SKILL BAR ANIMATION ----------
const barObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.skill-fill').forEach(b => { b.style.width = b.dataset.pct + '%'; });
      barObs.unobserve(e.target);
    }
  });
}, { threshold: .3 });
document.querySelectorAll('.ccard').forEach(c => barObs.observe(c));

// ---------- EXPLORE: SEARCH & FILTER ----------
(function initExplore() {
  const searchInput = document.getElementById('careerSearch');
  const filterBtns  = document.querySelectorAll('.ftab');
  const cards       = document.querySelectorAll('.ccard');
  if (!searchInput && !filterBtns.length) return;
  let activeFilter = 'all';
  function filterCards() {
    const q = searchInput?.value.toLowerCase() || '';
    let count = 0;
    cards.forEach(card => {
      const cat   = card.dataset.cat || '';
      const txt   = card.textContent.toLowerCase();
      const match = (activeFilter === 'all' || cat === activeFilter) && (!q || txt.includes(q));
      card.style.display = match ? '' : 'none';
      if (match) count++;
    });
    const noRes = document.getElementById('noRes');
    if (noRes) {
      noRes.style.display = count === 0 ? 'block' : 'none';
      const t = document.getElementById('noResTerm');
      if (t) t.textContent = q;
    }
  }
  searchInput?.addEventListener('input', filterCards);
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('on'));
      btn.classList.add('on');
      activeFilter = btn.dataset.cat;
      filterCards();
    });
  });
})();

// ---------- ASSESSMENT ----------
(function initAssessment() {
  if (!document.getElementById('assessBox')) return;

  const QUESTIONS = [
    {
      text: "How do you prefer to solve problems?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "🔢 Analytically — data and logic", val: "analytical" },
        { label: "🎨 Creatively — imagination first", val: "creative" },
        { label: "👥 Collaboratively — with a team", val: "social" },
        { label: "🔧 Hands-on — by building things", val: "practical" }
      ]
    },
    {
      text: "Which environment do you thrive in?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "💻 Deep focus behind a screen", val: "tech" },
        { label: "🤝 Face-to-face with people", val: "social" },
        { label: "🏥 Helping and supporting others", val: "care" },
        { label: "🏗️ Physical or hands-on settings", val: "practical" }
      ]
    },
    {
      text: "What motivates you most at work?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "💰 High salary and financial growth", val: "finance" },
        { label: "🌍 Making a positive impact", val: "purpose" },
        { label: "🚀 Constant learning and innovation", val: "growth" },
        { label: "🏆 Recognition and advancement", val: "prestige" }
      ]
    },
    {
      text: "How comfortable are you with technology?",
      hint: "Choose one",
      multi: false,
      opts: [
        { label: "🔥 Very comfortable — I love tech", val: "tech-high" },
        { label: "✅ Comfortable with the basics", val: "tech-mid" },
        { label: "📊 I prefer using, not building tech", val: "tech-user" },
        { label: "🌱 I prefer non-technical work", val: "tech-low" }
      ]
    },
    {
      text: "Which skill is your strongest?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "💡 Critical thinking & analysis", val: "analytical" },
        { label: "✍️ Communication & storytelling", val: "social" },
        { label: "🎨 Design & visual creativity", val: "creative" },
        { label: "🧑‍🤝‍🧑 Leadership & management", val: "leadership" }
      ]
    },
    {
      text: "How do you approach risk?",
      hint: "Choose one",
      multi: false,
      opts: [
        { label: "🚀 Embrace it — growth through risk", val: "risk-high" },
        { label: "⚖️ Calculated, data-driven risks", val: "risk-mid" },
        { label: "🛡️ Prefer stability and security", val: "risk-low" },
        { label: "🌊 Love entrepreneurial ventures", val: "startup" }
      ]
    },
    {
      text: "What tasks energise you most?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "🔍 Research and deep analysis", val: "analytical" },
        { label: "🛠️ Building and creating things", val: "practical" },
        { label: "🎤 Presenting and influencing others", val: "social" },
        { label: "🩺 Caring for and supporting people", val: "care" }
      ]
    },
    {
      text: "What is your educational background?",
      hint: "Choose one",
      multi: false,
      opts: [
        { label: "🎓 Science / Engineering / Maths", val: "stem" },
        { label: "🎨 Arts / Humanities / Design", val: "creative" },
        { label: "💼 Business / Commerce / Law", val: "social" },
        { label: "🏥 Medicine / Biology / Health", val: "care" }
      ]
    },
    {
      text: "Where do you see yourself in 5 years?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "🏢 Senior role at a large company", val: "corporate" },
        { label: "🚀 Running my own startup", val: "startup" },
        { label: "🌍 Working remotely from anywhere", val: "remote" },
        { label: "💙 Leading a mission-driven team", val: "purpose" }
      ]
    },
    {
      text: "Which work style fits you best?",
      hint: "Select all that apply",
      multi: true,
      opts: [
        { label: "🤿 Deep solo, focused work", val: "analytical" },
        { label: "🤝 Collaborative team projects", val: "social" },
        { label: "⚡ Fast-paced varied challenges", val: "creative" },
        { label: "📋 Structured with clear processes", val: "practical" }
      ]
    }
  ];

  const ALL_CAREERS = {
    analytical: [
      { title:"Data Scientist", match:97, icon:"📊", desc:"Turn complex data into business-driving insights.", sal:"₹8L–₹32L", clr:"#0d7a6b" },
      { title:"AI/ML Engineer", match:95, icon:"🤖", desc:"Build the AI systems powering the future.", sal:"₹12L–₹55L", clr:"#b07d10" },
      { title:"Financial Analyst", match:91, icon:"📈", desc:"Guide investment strategies with sharp analysis.", sal:"₹6L–₹22L", clr:"#3b82f6" },
      { title:"Quantitative Analyst", match:89, icon:"🔢", desc:"Model risk and returns for financial institutions.", sal:"₹14L–₹45L", clr:"#a855f7" },
      { title:"Business Intelligence Analyst", match:87, icon:"📉", desc:"Transform raw data into strategic business insights.", sal:"₹7L–₹20L", clr:"#0d7a6b" },
      { title:"Actuary", match:85, icon:"🎲", desc:"Assess financial risk using mathematics and statistics.", sal:"₹8L–₹28L", clr:"#b07d10" },
      { title:"Research Scientist", match:83, icon:"🔬", desc:"Push the boundaries of knowledge in your field.", sal:"₹10L–₹35L", clr:"#3b82f6" },
      { title:"Operations Research Analyst", match:81, icon:"⚙️", desc:"Optimise complex business operations with data.", sal:"₹7L–₹22L", clr:"#0d7a6b" },
      { title:"Epidemiologist", match:79, icon:"🦠", desc:"Investigate patterns of disease to protect public health.", sal:"₹6L–₹18L", clr:"#a855f7" },
      { title:"Economist", match:78, icon:"💹", desc:"Analyse economic trends and advise on policy and business.", sal:"₹8L–₹24L", clr:"#b07d10" },
    ],
    creative: [
      { title:"UX Designer", match:96, icon:"🎨", desc:"Craft digital experiences people love to use.", sal:"₹6L–₹28L", clr:"#a855f7" },
      { title:"Brand Strategist", match:92, icon:"✨", desc:"Shape how the world perceives brands.", sal:"₹7L–₹24L", clr:"#b07d10" },
      { title:"Motion Designer", match:88, icon:"🎬", desc:"Bring ideas to life through animation.", sal:"₹5L–₹20L", clr:"#ef4444" },
      { title:"Creative Director", match:86, icon:"🖌️", desc:"Lead creative vision across campaigns and products.", sal:"₹14L–₹50L", clr:"#a855f7" },
      { title:"Game Designer", match:84, icon:"🎮", desc:"Design mechanics and worlds that captivate players.", sal:"₹6L–₹26L", clr:"#0d7a6b" },
      { title:"Content Strategist", match:82, icon:"📝", desc:"Plan and create content that drives business growth.", sal:"₹5L–₹18L", clr:"#3b82f6" },
      { title:"Graphic Designer", match:80, icon:"🎭", desc:"Communicate ideas visually across print and digital.", sal:"₹4L–₹16L", clr:"#b07d10" },
      { title:"Copywriter", match:78, icon:"✍️", desc:"Craft compelling words that move people to action.", sal:"₹4L–₹18L", clr:"#ef4444" },
      { title:"UI Designer", match:76, icon:"📱", desc:"Design beautiful, functional interfaces for apps and web.", sal:"₹6L–₹22L", clr:"#a855f7" },
      { title:"Architect", match:74, icon:"🏛️", desc:"Design spaces that are functional, beautiful, and sustainable.", sal:"₹5L–₹22L", clr:"#0d7a6b" },
    ],
    social: [
      { title:"Product Manager", match:95, icon:"📱", desc:"Lead teams to ship products users love.", sal:"₹12L–₹55L", clr:"#0d7a6b" },
      { title:"Marketing Manager", match:91, icon:"📣", desc:"Connect brands with the right audiences.", sal:"₹7L–₹26L", clr:"#b07d10" },
      { title:"HR Business Partner", match:87, icon:"🤝", desc:"Champion people and culture at scale.", sal:"₹7L–₹24L", clr:"#3b82f6" },
      { title:"Public Relations Manager", match:85, icon:"📢", desc:"Shape public perception of organisations.", sal:"₹6L–₹20L", clr:"#a855f7" },
      { title:"Social Media Manager", match:83, icon:"📲", desc:"Build engaged communities for brands online.", sal:"₹4L–₹16L", clr:"#ef4444" },
      { title:"Corporate Trainer", match:81, icon:"🎓", desc:"Develop people's skills to drive business performance.", sal:"₹5L–₹18L", clr:"#0d7a6b" },
      { title:"Recruitment Specialist", match:79, icon:"🔎", desc:"Find and attract top talent to growing organisations.", sal:"₹5L–₹20L", clr:"#b07d10" },
      { title:"Event Manager", match:77, icon:"🎪", desc:"Plan and execute unforgettable events and experiences.", sal:"₹4L–₹16L", clr:"#3b82f6" },
      { title:"Journalist", match:75, icon:"📰", desc:"Investigate and report stories that matter.", sal:"₹4L–₹14L", clr:"#a855f7" },
      { title:"Community Manager", match:73, icon:"👥", desc:"Cultivate vibrant communities for brands and organisations.", sal:"₹4L–₹14L", clr:"#0d7a6b" },
    ],
    practical: [
      { title:"DevOps Engineer", match:94, icon:"⚙️", desc:"Build and optimise the systems running the web.", sal:"₹10L–₹38L", clr:"#0d7a6b" },
      { title:"Software Engineer", match:92, icon:"💻", desc:"Build products used by millions worldwide.", sal:"₹8L–₹40L", clr:"#b07d10" },
      { title:"Cloud Architect", match:90, icon:"☁️", desc:"Design scalable, resilient cloud infrastructure.", sal:"₹18L–₹60L", clr:"#3b82f6" },
      { title:"Cybersecurity Analyst", match:88, icon:"🔒", desc:"Protect organisations from digital threats.", sal:"₹8L–₹32L", clr:"#a855f7" },
      { title:"Network Engineer", match:86, icon:"🌐", desc:"Design and maintain robust network infrastructure.", sal:"₹6L–₹24L", clr:"#0d7a6b" },
      { title:"Embedded Systems Engineer", match:84, icon:"🖥️", desc:"Build firmware and software for hardware devices.", sal:"₹8L–₹30L", clr:"#b07d10" },
      { title:"Robotics Engineer", match:82, icon:"🤖", desc:"Design and build autonomous robotic systems.", sal:"₹10L–₹35L", clr:"#3b82f6" },
      { title:"Civil Engineer", match:80, icon:"🏗️", desc:"Design and oversee construction of infrastructure.", sal:"₹5L–₹20L", clr:"#ef4444" },
      { title:"Mechanical Engineer", match:78, icon:"⚙️", desc:"Design mechanical systems and manufacturing processes.", sal:"₹5L–₹20L", clr:"#0d7a6b" },
      { title:"Quality Assurance Engineer", match:76, icon:"✅", desc:"Ensure software and systems meet quality standards.", sal:"₹5L–₹22L", clr:"#a855f7" },
    ],
    care: [
      { title:"Healthcare Data Analyst", match:93, icon:"🏥", desc:"Use data to improve patient outcomes and care.", sal:"₹7L–₹24L", clr:"#0d7a6b" },
      { title:"Clinical Psychologist", match:90, icon:"🧠", desc:"Help people overcome mental health challenges.", sal:"₹5L–₹18L", clr:"#a855f7" },
      { title:"Biomedical Engineer", match:87, icon:"🔬", desc:"Develop medical devices and healthcare technology.", sal:"₹6L–₹24L", clr:"#3b82f6" },
      { title:"Nurse Practitioner", match:85, icon:"💉", desc:"Provide advanced clinical care to patients.", sal:"₹4L–₹14L", clr:"#b07d10" },
      { title:"Social Worker", match:82, icon:"💛", desc:"Support vulnerable individuals and communities.", sal:"₹3L–₹10L", clr:"#0d7a6b" },
      { title:"Physiotherapist", match:80, icon:"🦾", desc:"Help patients recover movement and reduce pain.", sal:"₹4L–₹14L", clr:"#ef4444" },
      { title:"Nutritionist / Dietitian", match:78, icon:"🥗", desc:"Guide individuals to better health through nutrition.", sal:"₹4L–₹14L", clr:"#a855f7" },
      { title:"School Counselor", match:76, icon:"🏫", desc:"Support students' emotional and academic development.", sal:"₹3L–₹10L", clr:"#3b82f6" },
      { title:"Occupational Therapist", match:74, icon:"🖐️", desc:"Help people regain daily living and working skills.", sal:"₹4L–₹14L", clr:"#0d7a6b" },
      { title:"Veterinarian", match:72, icon:"🐾", desc:"Provide medical care to animals and support owners.", sal:"₹4L–₹16L", clr:"#b07d10" },
    ],
    leadership: [
      { title:"Management Consultant", match:95, icon:"💼", desc:"Advise organisations on strategy and performance.", sal:"₹12L–₹50L", clr:"#0d7a6b" },
      { title:"Chief Executive Officer", match:92, icon:"👑", desc:"Lead organisations toward their vision and goals.", sal:"₹25L–₹2Cr+", clr:"#b07d10" },
      { title:"Chief Technology Officer", match:90, icon:"🔭", desc:"Set technical vision and lead engineering teams.", sal:"₹28L–₹2Cr+", clr:"#3b82f6" },
      { title:"Operations Manager", match:88, icon:"📋", desc:"Ensure smooth, efficient day-to-day business operations.", sal:"₹8L–₹28L", clr:"#a855f7" },
      { title:"Program Manager", match:86, icon:"🗺️", desc:"Lead complex, multi-team initiatives to success.", sal:"₹10L–₹36L", clr:"#0d7a6b" },
      { title:"Strategy Consultant", match:84, icon:"♟️", desc:"Help businesses make transformational strategic decisions.", sal:"₹14L–₹45L", clr:"#b07d10" },
      { title:"Venture Capitalist", match:82, icon:"💎", desc:"Identify and fund the next generation of startups.", sal:"₹20L–₹1Cr+", clr:"#ef4444" },
      { title:"Non-Profit Director", match:80, icon:"🌱", desc:"Lead organisations creating meaningful social change.", sal:"₹6L–₹24L", clr:"#3b82f6" },
      { title:"Policy Analyst", match:78, icon:"📜", desc:"Research and develop policies that shape society.", sal:"₹6L–₹20L", clr:"#a855f7" },
      { title:"Entrepreneur", match:76, icon:"🚀", desc:"Build something from scratch that changes the world.", sal:"Variable", clr:"#0d7a6b" },
    ],
    stem: [
      { title:"Full Stack Developer", match:93, icon:"💻", desc:"Build complete web applications from front to back.", sal:"₹7L–₹35L", clr:"#0d7a6b" },
      { title:"Data Engineer", match:91, icon:"🗄️", desc:"Build pipelines that power data-driven organisations.", sal:"₹10L–₹40L", clr:"#b07d10" },
      { title:"Blockchain Developer", match:89, icon:"⛓️", desc:"Build decentralised applications and smart contracts.", sal:"₹12L–₹50L", clr:"#3b82f6" },
      { title:"Bioinformatician", match:87, icon:"🧬", desc:"Apply computing to solve biological and medical problems.", sal:"₹8L–₹28L", clr:"#a855f7" },
      { title:"Aerospace Engineer", match:85, icon:"🚀", desc:"Design aircraft, spacecraft and related systems.", sal:"₹8L–₹30L", clr:"#0d7a6b" },
      { title:"Nuclear Engineer", match:83, icon:"⚛️", desc:"Develop and apply nuclear energy and technology.", sal:"₹8L–₹28L", clr:"#b07d10" },
      { title:"Environmental Scientist", match:81, icon:"🌿", desc:"Study the environment to solve ecological problems.", sal:"₹5L–₹18L", clr:"#3b82f6" },
      { title:"Geologist", match:79, icon:"⛏️", desc:"Study Earth's processes, materials, and history.", sal:"₹5L–₹20L", clr:"#ef4444" },
      { title:"Material Scientist", match:77, icon:"🧪", desc:"Develop new materials for advanced applications.", sal:"₹7L–₹26L", clr:"#0d7a6b" },
      { title:"Statistician", match:75, icon:"📐", desc:"Apply statistical methods to solve real-world problems.", sal:"₹7L–₹24L", clr:"#a855f7" },
    ],
    finance: [
      { title:"Investment Banker", match:95, icon:"🏦", desc:"Advise on mergers, acquisitions, and capital markets.", sal:"₹14L–₹80L", clr:"#0d7a6b" },
      { title:"Chartered Accountant", match:92, icon:"📒", desc:"Manage finances and ensure regulatory compliance.", sal:"₹7L–₹30L", clr:"#b07d10" },
      { title:"Portfolio Manager", match:90, icon:"📊", desc:"Manage investment portfolios for clients or funds.", sal:"₹15L–₹70L", clr:"#3b82f6" },
      { title:"Risk Manager", match:88, icon:"🛡️", desc:"Identify and mitigate financial and operational risks.", sal:"₹10L–₹40L", clr:"#a855f7" },
      { title:"Tax Consultant", match:86, icon:"💰", desc:"Advise individuals and businesses on tax planning.", sal:"₹6L–₹24L", clr:"#0d7a6b" },
      { title:"Forex Trader", match:84, icon:"💱", desc:"Trade currencies across global financial markets.", sal:"₹8L–₹60L", clr:"#b07d10" },
      { title:"Corporate Finance Manager", match:82, icon:"📁", desc:"Manage capital structure and financial planning.", sal:"₹12L–₹45L", clr:"#3b82f6" },
      { title:"Insurance Actuary", match:80, icon:"📋", desc:"Model risk for insurance pricing and reserves.", sal:"₹8L–₹30L", clr:"#ef4444" },
      { title:"Wealth Manager", match:78, icon:"💼", desc:"Provide comprehensive financial planning to HNIs.", sal:"₹10L–₹50L", clr:"#0d7a6b" },
      { title:"Compliance Officer", match:76, icon:"⚖️", desc:"Ensure organisations adhere to laws and regulations.", sal:"₹7L–₹28L", clr:"#a855f7" },
    ],
    purpose: [
      { title:"Sustainability Consultant", match:94, icon:"🌱", desc:"Help organisations reduce environmental impact.", sal:"₹7L–₹28L", clr:"#0d7a6b" },
      { title:"NGO Program Manager", match:91, icon:"💛", desc:"Design and run programs creating social change.", sal:"₹5L–₹18L", clr:"#b07d10" },
      { title:"Social Entrepreneur", match:89, icon:"🌍", desc:"Build businesses that solve societal problems.", sal:"Variable", clr:"#3b82f6" },
      { title:"Environmental Lawyer", match:87, icon:"⚖️", desc:"Advocate for environmental protection through law.", sal:"₹6L–₹24L", clr:"#a855f7" },
      { title:"Health Educator", match:85, icon:"❤️", desc:"Empower communities to make healthier choices.", sal:"₹4L–₹14L", clr:"#0d7a6b" },
      { title:"Urban Planner", match:83, icon:"🏙️", desc:"Design cities that are liveable, equitable and green.", sal:"₹6L–₹20L", clr:"#b07d10" },
      { title:"Education Technologist", match:81, icon:"📱", desc:"Use technology to transform how people learn.", sal:"₹7L–₹26L", clr:"#3b82f6" },
      { title:"Disaster Relief Coordinator", match:79, icon:"🆘", desc:"Organise rapid response to humanitarian crises.", sal:"₹4L–₹16L", clr:"#ef4444" },
      { title:"Public Health Officer", match:77, icon:"🏥", desc:"Design and implement public health policies.", sal:"₹5L–₹18L", clr:"#0d7a6b" },
      { title:"Conservation Scientist", match:75, icon:"🦁", desc:"Protect biodiversity and natural ecosystems.", sal:"₹5L–₹18L", clr:"#a855f7" },
    ]
  };

  let qIdx = 0, answers = [];
  let selectedVals = [];

  function show(id) {
    document.querySelectorAll('.ascreen').forEach(s => s.classList.remove('on'));
    document.getElementById(id)?.classList.add('on');
  }
  window.startAssessment = () => { qIdx = 0; answers = []; selectedVals = []; show('scQuestions'); renderQ(); };
  window.retakeAssessment = () => { qIdx = 0; answers = []; selectedVals = []; show('scIntro'); };

  window.toggleOpt = (el, val, isMulti) => {
    if (!isMulti) {
      document.querySelectorAll('.q-opt').forEach(o => o.classList.remove('sel'));
      selectedVals = [val];
    } else {
      const idx = selectedVals.indexOf(val);
      if (idx === -1) { selectedVals.push(val); el.classList.toggle('sel', true); }
      else { selectedVals.splice(idx, 1); el.classList.toggle('sel', false); }
      // Update all opts
      document.querySelectorAll('.q-opt').forEach(o => {
        o.classList.toggle('sel', selectedVals.includes(o.dataset.val));
      });
    }
    if (!isMulti) el.classList.add('sel');
    document.getElementById('qNext').disabled = selectedVals.length === 0;
  };

  window.prevQ = () => { if (qIdx > 0) { qIdx--; selectedVals = answers[qIdx] || []; renderQ(); } };
  window.nextQ = () => {
    if (selectedVals.length === 0) return;
    answers[qIdx] = [...selectedVals];
    if (qIdx < QUESTIONS.length - 1) { qIdx++; selectedVals = answers[qIdx] || []; renderQ(); }
    else submitAssessment();
  };

  function renderQ() {
    const q = QUESTIONS[qIdx];
    document.getElementById('aProg').style.width = (qIdx / QUESTIONS.length * 100) + '%';
    document.getElementById('aProgLbl').textContent = `${qIdx+1} / ${QUESTIONS.length}`;
    document.getElementById('qBack').style.visibility = qIdx === 0 ? 'hidden' : 'visible';
    document.getElementById('qNext').disabled = selectedVals.length === 0;
    document.getElementById('qWrap').innerHTML = `
      <div class="q-num">${String(qIdx+1).padStart(2,'0')}</div>
      <div class="q-txt">${q.text}</div>
      <div class="q-hint">${q.hint}</div>
      <div class="q-opts">
        ${q.opts.map(o => `
          <div class="q-opt${selectedVals.includes(o.val)?' sel':''}" data-val="${o.val}" onclick="toggleOpt(this,'${o.val}',${q.multi})">
            <div class="q-opt-check"></div>
            ${o.label}
          </div>
        `).join('')}
      </div>
    `;
  }

  function submitAssessment() {
    show('scLoading');
    const steps = ['ls1','ls2','ls3','ls4'];
    steps.forEach((id, i) => setTimeout(() => document.getElementById(id).textContent = '✅', (i+1)*700));
    setTimeout(showResults, 3400);
  }

  function showResults() {
    const counts = {};
    answers.forEach(arr => {
      arr.forEach(a => {
        const b = (a||'').split('-')[0];
        counts[b] = (counts[b]||0)+1;
      });
    });
    const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
    const dom = sorted[0]?.[0] || 'analytical';
    const secondary = sorted[1]?.[0];
    let list = ALL_CAREERS[dom] || ALL_CAREERS.analytical;
    if (secondary && ALL_CAREERS[secondary]) {
      list = [...list.slice(0,2), ...ALL_CAREERS[secondary].slice(0,1), ...list.slice(2,3)].slice(0,4);
    } else {
      list = list.slice(0,4);
    }

    document.getElementById('resList').innerHTML = list.map((c,i) => `
      <div class="rcard" style="--d:${i*.15}s; border-color:${c.clr}22">
        <div class="rcard-rank">#${i+1}</div>
        <div class="rcard-icon">${c.icon}</div>
        <div class="rcard-ring" style="background:${c.clr}">${c.match}%</div>
        <div style="flex:1">
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
        </div>
        <div>
          <div class="rcard-sal">${c.sal}<span>/yr</span></div>
        </div>
      </div>
    `).join('');
    show('scResults');
    // Save results to user profile
    const currentUser = JSON.parse(localStorage.getItem('cp_current') || 'null');
    if (currentUser) {
      localStorage.setItem('cp_results_' + currentUser.email, JSON.stringify(list));
    }
  }
})();

// ---------- ROADMAP ----------
(function initRoadmap() {
  const display = document.getElementById('rmDisplay');
  if (!display) return;

  const ALL_ROADMAPS = {
    software:   { title:"Software Engineer",           icon:"💻", img:"https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹8L–₹40L", time:"12–18 months", color:"#0d7a6b", phases:[{phase:"Phase 1",title:"Foundations",months:"Months 1–3",icon:"🌱",tasks:["Python or JavaScript fundamentals","Data structures & algorithms","HTML/CSS for web context","Git & GitHub basics","Build 2 beginner projects"],res:["freeCodeCamp","CS50 (Harvard)","The Odin Project"]},{phase:"Phase 2",title:"Core Skills",months:"Months 3–7",icon:"⚙️",tasks:["Frontend: React or Backend: Node.js","SQL & NoSQL databases","REST API design","Testing basics","Build 3–4 portfolio projects"],res:["React Docs","Node.js official","PostgreSQL Tutorial"]},{phase:"Phase 3",title:"Professional Tools",months:"Months 7–10",icon:"🏗️",tasks:["Cloud basics: AWS or GCP","Docker & containerisation","CI/CD pipelines","Agile & Scrum workflow","Code reviews & clean code"],res:["AWS Free Tier","Docker Docs","GitHub Actions"]},{phase:"Phase 4",title:"Job Ready",months:"Months 10–12",icon:"🚀",tasks:["Polish GitHub (5+ projects)","System Design interview prep","50 LeetCode problems","Network on LinkedIn","Apply 10–20 roles/week"],res:["Neetcode.io","System Design Primer","LinkedIn"]}] },
    data:       { title:"Data Scientist",              icon:"📊", img:"https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹8L–₹32L", time:"12–24 months", color:"#b07d10", phases:[{phase:"Phase 1",title:"Math & Python",months:"Months 1–4",icon:"🔢",tasks:["Python: NumPy, Pandas, Matplotlib","Statistics & probability","Linear algebra basics","Data cleaning","Basic SQL queries"],res:["Khan Academy Stats","Kaggle Python","DataCamp"]},{phase:"Phase 2",title:"Machine Learning",months:"Months 4–9",icon:"🤖",tasks:["Scikit-learn ML algorithms","Supervised & unsupervised learning","Feature engineering","Model evaluation & tuning","Deep learning with TensorFlow"],res:["fast.ai","Andrew Ng ML Course","Kaggle Competitions"]},{phase:"Phase 3",title:"Advanced Skills",months:"Months 9–16",icon:"🎯",tasks:["NLP or Computer Vision","Big Data: Spark basics","Advanced SQL","Cloud ML: AWS SageMaker or GCP","A/B testing & experimentation"],res:["Google Cloud","Spark Tutorial","Towards Data Science"]},{phase:"Phase 4",title:"Launch Career",months:"Months 16–24",icon:"🚀",tasks:["3 end-to-end DS projects","Publish on Kaggle & GitHub","Write case study articles","SQL & ML interview prep","Target DS roles at tech companies"],res:["Kaggle","Towards Data Science","StrataScratch"]}] },
    ux:         { title:"UX Designer",                 icon:"🎨", img:"https://images.unsplash.com/photo-1561070791-2526d30994b5?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹6L–₹28L", time:"9–15 months", color:"#a855f7", phases:[{phase:"Phase 1",title:"Design Fundamentals",months:"Months 1–3",icon:"🎨",tasks:["UX principles & human psychology","Master Figma","Typography, colour theory, layout","User research methods","Wireframing techniques"],res:["Google UX Certificate","Figma Tutorials","Nielsen Norman Group"]},{phase:"Phase 2",title:"Research & Testing",months:"Months 3–6",icon:"🔍",tasks:["Conduct user interviews","Usability testing","Personas & journey maps","Information architecture","Design systems"],res:["UXPin Blog","Maze.design","Optimal Workshop"]},{phase:"Phase 3",title:"Portfolio Building",months:"Months 6–10",icon:"💼",tasks:["Complete 3 full UX case studies","Problem → research → solution narrative","Motion & micro-interaction designs","Senior designer feedback","Redesign an existing popular app"],res:["Behance","Dribbble","UX Portfolio Guide"]},{phase:"Phase 4",title:"Land the Job",months:"Months 10–15",icon:"🚀",tasks:["Publish portfolio on Behance/personal site","Apply to junior/mid UX roles","Prepare for design challenges","Practice presenting your work","Network at design meetups"],res:["Layers.fm Podcast","UXDesign.cc","LinkedIn Design"]}] },
    pm:         { title:"Product Manager",             icon:"📱", img:"https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹12L–₹55L", time:"18–24 months", color:"#3b82f6", phases:[{phase:"Phase 1",title:"PM Foundations",months:"Months 1–4",icon:"📖",tasks:["Read Inspired by Marty Cagan","Product frameworks: OKRs, PRDs","Agile & Scrum deeply","Study why top products succeed","Basic SQL & data literacy"],res:["Reforge","Product School","Lenny's Newsletter"]},{phase:"Phase 2",title:"Build PM Skills",months:"Months 4–10",icon:"🛠️",tasks:["Conduct user interviews","Write product requirements documents","Analytics: Amplitude, Mixpanel","A/B testing & experimentation","Stakeholder communication"],res:["Product Hunt","Amplitude Academy","Jira Tutorials"]},{phase:"Phase 3",title:"Real Experience",months:"Months 10–16",icon:"⚡",tasks:["Build & launch a side project","Contribute to open-source product","PM volunteer work for non-profit","Create public product teardown","Build your PM network"],res:["Product Teardowns","ProductHunt","Mind the Product"]},{phase:"Phase 4",title:"Job Hunt",months:"Months 16–24",icon:"🚀",tasks:["Tailor apps for APM/PM roles","PM interview framework practice","Estimation & design question prep","5 strong PM case studies","Target passion-aligned companies"],res:["Cracking the PM Interview","Exponent.fm","Glassdoor"]}] },
    aiml:       { title:"AI/ML Engineer",              icon:"🤖", img:"https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹12L–₹55L", time:"18–30 months", color:"#0d7a6b", phases:[{phase:"Phase 1",title:"Math & Python",months:"Months 1–5",icon:"🔢",tasks:["Python, NumPy, Pandas mastery","Linear algebra & calculus","Statistics & probability","Scikit-learn ML algorithms","Data preprocessing & visualisation"],res:["fast.ai","Coursera ML Specialisation","Khan Academy Math"]},{phase:"Phase 2",title:"Deep Learning",months:"Months 5–12",icon:"🧠",tasks:["Neural networks from scratch","TensorFlow & PyTorch","CNNs, RNNs, Transformers","Model training & hyperparameter tuning","GPU training & optimisation"],res:["fast.ai Deep Learning","PyTorch Tutorials","Deep Learning AI"]},{phase:"Phase 3",title:"Specialisation",months:"Months 12–20",icon:"🎯",tasks:["Choose: NLP, CV, RL, or Generative AI","LLMs & fine-tuning (Hugging Face)","MLOps: model deployment & monitoring","Cloud ML: AWS SageMaker / GCP Vertex","Research paper reading & replication"],res:["Hugging Face","MLflow","Google Cloud AI"]},{phase:"Phase 4",title:"Industry Ready",months:"Months 20–30",icon:"🚀",tasks:["3 end-to-end ML projects on GitHub","Kaggle competitions (top 20%)","Publish on Medium or Arxiv","Crack ML system design interviews","Target ML Engineer roles at AI companies"],res:["Papers With Code","Kaggle","Arxiv"]}] },
    cloud:      { title:"Cloud Architect",             icon:"☁️", img:"https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹18L–₹60L", time:"12–18 months", color:"#3b82f6", phases:[{phase:"Phase 1",title:"Cloud Fundamentals",months:"Months 1–3",icon:"🌱",tasks:["Linux & networking basics","AWS/GCP/Azure core services","Cloud storage, compute, networking","Identity & Access Management","Cost optimisation basics"],res:["AWS Free Tier","Cloud Guru","Linux Foundation"]},{phase:"Phase 2",title:"Core Architecture",months:"Months 3–8",icon:"🏗️",tasks:["Microservices architecture","Kubernetes & container orchestration","Serverless computing","Infrastructure as Code: Terraform","CI/CD pipelines in the cloud"],res:["Kubernetes Docs","Terraform Docs","AWS Well-Architected"]},{phase:"Phase 3",title:"Advanced & Security",months:"Months 8–14",icon:"🔒",tasks:["Cloud security best practices","Multi-cloud & hybrid strategies","Disaster recovery & high availability","Cloud cost management at scale","Enterprise architecture patterns"],res:["AWS Security","CIS Benchmarks","Cloud FinOps Foundation"]},{phase:"Phase 4",title:"Certification Sprint",months:"Months 14–18",icon:"🏆",tasks:["AWS Solutions Architect Professional","GCP Professional Cloud Architect","Azure Solutions Expert","Build architecture portfolio","Apply to senior cloud roles"],res:["A Cloud Guru","Whizlabs","Official AWS Docs"]}] },
    cybersec:   { title:"Cybersecurity Analyst",       icon:"🔒", img:"https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹8L–₹32L", time:"12–18 months", color:"#ef4444", phases:[{phase:"Phase 1",title:"Security Fundamentals",months:"Months 1–3",icon:"📚",tasks:["Networking: TCP/IP, DNS, HTTP","Operating systems: Linux & Windows","Cryptography basics","CIA Triad & security principles","CompTIA Security+ preparation"],res:["TryHackMe","Professor Messer","Cyber Aces"]},{phase:"Phase 2",title:"Hands-On Skills",months:"Months 3–8",icon:"🛠️",tasks:["Ethical hacking basics","Penetration testing fundamentals","SIEM tools: Splunk, IBM QRadar","Vulnerability assessment","Incident response procedures"],res:["Hack The Box","OWASP","Splunk Free Tier"]},{phase:"Phase 3",title:"Specialisation",months:"Months 8–14",icon:"🎯",tasks:["Choose: SOC Analyst, Pen Tester, or Cloud Sec","Advanced malware analysis","Threat intelligence & hunting","Digital forensics basics","Bug bounty programmes"],res:["SANS Institute","Offensive Security","HackerOne"]},{phase:"Phase 4",title:"Certifications & Job",months:"Months 14–18",icon:"🏆",tasks:["CompTIA Security+ (or CEH)","Build CTF portfolio","GitHub with security projects","Network with local security groups","Target SOC Analyst or Pen Tester roles"],res:["CompTIA","EC-Council","LinkedIn"]}] },
    devops:     { title:"DevOps Engineer",             icon:"⚙️", img:"https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹10L–₹38L", time:"12–20 months", color:"#0d7a6b", phases:[{phase:"Phase 1",title:"Foundation Skills",months:"Months 1–3",icon:"🌱",tasks:["Linux administration","Git & version control","Bash scripting","Networking fundamentals","Docker basics"],res:["Linux Journey","Docker Docs","GitHub Learning Lab"]},{phase:"Phase 2",title:"CI/CD & Automation",months:"Months 3–8",icon:"🔄",tasks:["Jenkins, GitHub Actions, GitLab CI","Docker & Docker Compose","Kubernetes fundamentals","Ansible for configuration management","Monitoring: Prometheus & Grafana"],res:["Kubernetes.io","Ansible Docs","Grafana Tutorials"]},{phase:"Phase 3",title:"Cloud & Scale",months:"Months 8–14",icon:"☁️",tasks:["Cloud provider: AWS, GCP, or Azure","Infrastructure as Code: Terraform","Helm charts for Kubernetes","Log aggregation: ELK Stack","Site Reliability Engineering principles"],res:["Terraform Registry","Elastic Docs","SRE Book (Google)"]},{phase:"Phase 4",title:"Senior Level",months:"Months 14–20",icon:"🚀",tasks:["Build a complete DevOps portfolio project","AWS/GCP certifications","System design for scalable architectures","Contribute to open source DevOps tools","Target DevOps/Platform Engineer roles"],res:["A Cloud Guru","KodeKloud","The DevOps Handbook"]}] },
    blockchain: { title:"Blockchain Developer",        icon:"⛓️", img:"https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹12L–₹50L", time:"15–24 months", color:"#b07d10", phases:[{phase:"Phase 1",title:"Web3 Fundamentals",months:"Months 1–4",icon:"📚",tasks:["Blockchain basics & consensus mechanisms","Cryptography for blockchain","Ethereum & how smart contracts work","JavaScript & Node.js solidly","Solidity language basics"],res:["CryptoZombies","Ethereum.org","Solidity Docs"]},{phase:"Phase 2",title:"Smart Contract Dev",months:"Months 4–10",icon:"📜",tasks:["Advanced Solidity patterns","Hardhat & Truffle frameworks","Web3.js & Ethers.js","Smart contract security & auditing","DeFi protocols & patterns"],res:["OpenZeppelin","Hardhat Docs","Trail of Bits Blog"]},{phase:"Phase 3",title:"Full Stack Web3",months:"Months 10–17",icon:"🌐",tasks:["Next.js + Web3 full stack apps","IPFS & decentralised storage","NFT standards: ERC-721, ERC-1155","Layer 2 solutions: Polygon, Arbitrum","Cross-chain bridges & protocols"],res:["Alchemy University","Moralis","The Graph Docs"]},{phase:"Phase 4",title:"Launch & Earn",months:"Months 17–24",icon:"🚀",tasks:["Launch a DApp or DeFi project","Contribute to open source protocols","Smart contract audit portfolio","Participate in hackathons (ETHGlobal)","Target Blockchain Dev or DeFi roles"],res:["ETHGlobal","Gitcoin","Immunefi"]}] },
    fullstack:  { title:"Full Stack Developer",        icon:"🌐", img:"https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹7L–₹35L", time:"12–18 months", color:"#3b82f6", phases:[{phase:"Phase 1",title:"Frontend Foundation",months:"Months 1–3",icon:"🎨",tasks:["HTML5 & CSS3 mastery","JavaScript ES6+ deeply","React fundamentals","Responsive design & Flexbox/Grid","Git version control"],res:["MDN Web Docs","freeCodeCamp","The Odin Project"]},{phase:"Phase 2",title:"Backend Skills",months:"Months 3–8",icon:"⚙️",tasks:["Node.js & Express.js","RESTful API design","SQL & PostgreSQL","MongoDB & NoSQL","Authentication: JWT & OAuth"],res:["Node.js Docs","PostgreSQL Tutorial","MongoDB University"]},{phase:"Phase 3",title:"Advanced Stack",months:"Months 8–13",icon:"🏗️",tasks:["Next.js for SSR & SSG","TypeScript across the stack","Redis for caching","Docker for development","Testing: Jest, Cypress"],res:["Next.js Docs","TypeScript Handbook","Testing Library"]},{phase:"Phase 4",title:"Deploy & Get Hired",months:"Months 13–18",icon:"🚀",tasks:["Deploy 3+ full stack apps (Vercel, Railway)","Polish GitHub profile","System design interview prep","Build API documentation","Apply to full stack & backend roles"],res:["Vercel","System Design Primer","Tech Interview Handbook"]}] },
    dataanal:   { title:"Data Analyst",                icon:"📉", img:"https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹5L–₹18L", time:"6–12 months", color:"#b07d10", phases:[{phase:"Phase 1",title:"Data Fundamentals",months:"Months 1–2",icon:"📊",tasks:["Excel mastery: pivot tables, VLOOKUPs","SQL from scratch","Statistics & probability basics","Data cleaning & preparation","Google Sheets advanced"],res:["Excel Jet","Mode Analytics SQL","W3Schools SQL"]},{phase:"Phase 2",title:"Visualisation",months:"Months 2–5",icon:"📈",tasks:["Tableau or Power BI","Python with Pandas & Matplotlib","Storytelling with data","Dashboard design principles","Business metrics & KPIs"],res:["Tableau Public","Power BI Learning","Storytelling with Data Book"]},{phase:"Phase 3",title:"Advanced Analytics",months:"Months 5–9",icon:"🎯",tasks:["A/B testing & experimentation","Cohort analysis & funnel analysis","Predictive analytics basics","Google Analytics & GA4","Python for automation"],res:["Google Analytics Academy","DataCamp","Kaggle"]},{phase:"Phase 4",title:"Land the Role",months:"Months 9–12",icon:"🚀",tasks:["Build 3 analytics portfolio projects","Publish dashboards on Tableau Public","Prepare SQL interview questions","Crack case study interviews","Target Data Analyst roles at tech & FMCG"],res:["StrataScratch","DataLemur","LinkedIn"]}] },
    consultant: { title:"Management Consultant",       icon:"💼", img:"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹12L–₹50L", time:"18–24 months", color:"#0d7a6b", phases:[{phase:"Phase 1",title:"Business Foundations",months:"Months 1–4",icon:"📚",tasks:["Business strategy frameworks: Porter's 5 Forces, BCG Matrix","Financial modelling basics","Data analysis with Excel","Case interview basics","Industry research skills"],res:["Victor Cheng's Case Interview","Bain & Company Blog","HBR Articles"]},{phase:"Phase 2",title:"Case Interview Mastery",months:"Months 4–10",icon:"🧠",tasks:["200+ structured practice cases","McKinsey & BCG specific case formats","Behavioural interview (STAR method)","Chart & data interpretation","Group case interviews"],res:["Case in Point Book","PrepLounge","Consulting Club Resources"]},{phase:"Phase 3",title:"Networking & Brand",months:"Months 10–16",icon:"🤝",tasks:["Coffee chats with consultants","Build LinkedIn thought leadership","MBA networking (if targeting top firms)","Internship or project experience","Industry specialisation choice"],res:["LinkedIn","Alumni Networks","MBA Consulting Clubs"]},{phase:"Phase 4",title:"Secure the Offer",months:"Months 16–24",icon:"🏆",tasks:["Apply to Big 4 or MBB firms","Final round interview preparation","Personal story and fit answers","Negotiation strategy","Onboarding & first 90 days prep"],res:["Management Consulted","Glassdoor","Management Consulting Forum"]}] },
    investment: { title:"Investment Banker",           icon:"🏦", img:"https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹14L–₹80L", time:"18–24 months", color:"#b07d10", phases:[{phase:"Phase 1",title:"Finance Fundamentals",months:"Months 1–4",icon:"📊",tasks:["Financial accounting (P&L, Balance Sheet, CF)","Excel financial modelling","Valuation: DCF, Comps, Precedents","Capital markets basics","CFA Level 1 preparation"],res:["Investopedia","Breaking Into Wall Street","Corporate Finance Institute"]},{phase:"Phase 2",title:"Technical Skills",months:"Months 4–10",icon:"🔢",tasks:["Advanced financial modelling","LBO modelling","Merger modelling (M&A)","Pitch deck creation","Bloomberg Terminal basics"],res:["WSP Courses","Macabacus","Pitchbook"]},{phase:"Phase 3",title:"Deal Experience",months:"Months 10–16",icon:"💹",tasks:["Internship at bank or boutique","Deal team shadowing","Client presentation experience","Due diligence participation","Market research & industry reports"],res:["Target firm internship","LinkedIn networking","Vault Career Guides"]},{phase:"Phase 4",title:"Full-Time Offer",months:"Months 16–24",icon:"🚀",tasks:["Analyst program applications","Investment banking interview prep","Superday preparation","Offer negotiation","Joining M&A, ECM, or DCM team"],res:["WallStreetOasis","M&I","LinkedIn IB Groups"]}] },
    mktdigital: { title:"Digital Marketing Manager",  icon:"📲", img:"https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹5L–₹22L", time:"8–14 months", color:"#ef4444", phases:[{phase:"Phase 1",title:"Digital Marketing Basics",months:"Months 1–2",icon:"📱",tasks:["SEO fundamentals","Google Ads & PPC basics","Social media marketing","Email marketing basics","Google Analytics 4"],res:["Google Digital Garage","HubSpot Academy","Semrush Academy"]},{phase:"Phase 2",title:"Core Channels",months:"Months 2–6",icon:"📣",tasks:["Advanced SEO: technical & content","Meta Ads (Facebook & Instagram)","Content marketing strategy","Marketing automation: HubSpot / Mailchimp","Conversion rate optimisation"],res:["Ahrefs Blog","Neil Patel Blog","ConversionXL"]},{phase:"Phase 3",title:"Analytics & Growth",months:"Months 6–10",icon:"📊",tasks:["Data-driven decision making","Attribution modelling","A/B testing campaigns","Customer lifetime value optimisation","Growth hacking techniques"],res:["Google Analytics Academy","GrowthHackers","Marketing School Podcast"]},{phase:"Phase 4",title:"Senior Role",months:"Months 10–14",icon:"🚀",tasks:["Build a portfolio of campaigns with results","Google Ads & Analytics certifications","LinkedIn presence & thought leadership","Apply to Marketing Manager roles","Target D2C, SaaS or agency roles"],res:["Google Skillshop","LinkedIn Learning","Marketing Hiring Managers"]}] },
    hr:         { title:"HR Business Partner",         icon:"🤝", img:"https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹7L–₹24L", time:"12–18 months", color:"#a855f7", phases:[{phase:"Phase 1",title:"HR Fundamentals",months:"Months 1–3",icon:"📚",tasks:["Labour law & employment legislation (India)","Recruitment & talent acquisition basics","Compensation & benefits structures","Performance management systems","HR information systems (HRMS)"],res:["SHRM Learning","People Matters","NIPM Courses"]},{phase:"Phase 2",title:"Core HR Functions",months:"Months 3–8",icon:"👥",tasks:["Designing onboarding programmes","Employee engagement surveys","Learning & development frameworks","Conflict resolution & grievance handling","HR analytics with Excel"],res:["LinkedIn Learning HR","Coursera HRM","People Analytics Courses"]},{phase:"Phase 3",title:"Strategic HR",months:"Months 8–14",icon:"♟️",tasks:["Workforce planning & succession planning","Employer branding strategy","Culture transformation initiatives","Diversity, Equity & Inclusion programmes","Business partnering with leadership"],res:["Josh Bersin Blog","SHRM","Deloitte Human Capital Report"]},{phase:"Phase 4",title:"HRBP Role",months:"Months 14–18",icon:"🚀",tasks:["Pursue MBA HR or SHRM-CP certification","Build HR project portfolio","Network with CHROs and HR leaders","Target HRBP roles at mid-large organisations","Lead a capstone HR initiative"],res:["SHRM","XLRI HR Programs","LinkedIn CHRO Network"]}] },
    finance2:   { title:"Chartered Accountant",        icon:"📒", img:"https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹7L–₹30L", time:"36–48 months", color:"#3b82f6", phases:[{phase:"Phase 1",title:"Foundation & Intermediate",months:"Months 1–12",icon:"📚",tasks:["CA Foundation exam preparation","Accounting, Law, Economics & Maths","Intermediate (Group 1): Accounting, Law, Costing","Intermediate (Group 2): Taxation, Auditing, FM","ICAI study material & practice"],res:["ICAI Official","ICAI Study Material","CA Wizard"]},{phase:"Phase 2",title:"Articleship",months:"Months 12–30",icon:"💼",tasks:["3-year articleship with CA firm","Real audit, tax, and financial work","Gain expertise in GST & Income Tax","Learn Tally, SAP, or ERP systems","Build professional network"],res:["ICAI Articleship Portal","Big 4 Internship","CA Club India"]},{phase:"Phase 3",title:"Final Exam Prep",months:"Months 30–36",icon:"🎯",tasks:["CA Final Group 1: FR, SFM, Audit","CA Final Group 2: Law, Tax, ISCA","Elective paper choice","Mock exams with ICAI","SFM & Advanced Accounts revision"],res:["ICAI Final Study Material","CACMA","Sudhindra CA Coaching"]},{phase:"Phase 4",title:"Qualify & Excel",months:"Months 36–48",icon:"🏆",tasks:["Appear for CA Final exams","Apply for Articleship completion certificate","Pursue CPA or CFA if targeting global roles","Join Big 4 or corporate finance team","Build specialisation in Tax, Audit, or FP&A"],res:["ICAI","Big 4 Careers","CFA Institute"]}] },
    sustainability:{ title:"Sustainability Consultant", icon:"🌱", img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹7L–₹28L", time:"12–18 months", color:"#059669", phases:[{phase:"Phase 1",title:"Sustainability Basics",months:"Months 1–3",icon:"🌍",tasks:["Environmental science fundamentals","UN SDGs & ESG framework","Carbon accounting basics","Climate change science & policy","Corporate sustainability reporting"],res:["UN SDGs","GRI Standards","CDP Platform"]},{phase:"Phase 2",title:"Technical Skills",months:"Months 3–8",icon:"🔬",tasks:["Life cycle assessment (LCA)","ESG data collection & reporting","TCFD framework for climate risk","Renewable energy basics","Supply chain sustainability"],res:["ISO 14001","TCFD Framework","BSR Training"]},{phase:"Phase 3",title:"Consulting Skills",months:"Months 8–14",icon:"💼",tasks:["Stakeholder engagement strategies","Sustainability strategy development","Green building standards (LEED/IGBC)","Circular economy principles","Carbon footprint reduction roadmaps"],res:["World Resources Institute","WBCSD","GreenBiz"]},{phase:"Phase 4",title:"Career Launch",months:"Months 14–18",icon:"🚀",tasks:["Pursue ISO 14001 Lead Auditor certification","Build sustainability portfolio projects","Network with ESG professionals","Target sustainability roles at corporates or consultancies","Consider CFA ESG certificate"],res:["TERI","CII-ITC Centre","LinkedIn ESG Network"]}] },
    entrepreneur:{ title:"Entrepreneur / Startup Founder", icon:"🚀", img:"https://images.unsplash.com/photo-1552664730-d307ca884978?w=200&h=80&q=80&auto=format&fit=crop", salary:"Variable (₹0 to ₹Cr+)", time:"24–48 months", color:"#b07d10", phases:[{phase:"Phase 1",title:"Idea & Validation",months:"Months 1–4",icon:"💡",tasks:["Problem identification & market research","Customer discovery interviews (100+)","MVP definition & scoping","Competitive landscape analysis","Business model canvas"],res:["Lean Startup Book","Y Combinator's How to Start a Startup","Strategyzer"]},{phase:"Phase 2",title:"Build & Launch",months:"Months 4–12",icon:"🔨",tasks:["Build MVP (code or no-code)","Launch to first 100 customers","Product-market fit validation","Unit economics & pricing","Early team building"],res:["No-Code Tools (Webflow, Bubble)","Stripe Atlas","Product Hunt"]},{phase:"Phase 3",title:"Growth",months:"Months 12–24",icon:"📈",tasks:["Growth channels: SEO, Ads, Partnerships","Hiring first 5–10 team members","Fundraising: angels, seed round","OKR framework implementation","Customer success & retention"],res:["YC Startup School","AngelList","First Round Capital Blog"]},{phase:"Phase 4",title:"Scale",months:"Months 24–48",icon:"🏆",tasks:["Series A fundraising preparation","Scaling operations & processes","Building company culture","Board governance","Exploring strategic partnerships or M&A"],res:["Sequoia India","Blume Ventures","Naspers Foundry"]}] },
    teacher:    { title:"Education Technologist",      icon:"📱", img:"https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹7L–₹26L", time:"12–18 months", color:"#a855f7", phases:[{phase:"Phase 1",title:"Education Fundamentals",months:"Months 1–3",icon:"📚",tasks:["Instructional design principles (ADDIE, SAM)","Learning Management Systems (LMS)","Adult learning theory (Andragogy)","E-learning authoring tools: Articulate Rise","Educational psychology basics"],res:["ATD Learning","Coursera Learning Design","Articulate Community"]},{phase:"Phase 2",title:"Tech Skills",months:"Months 3–8",icon:"💻",tasks:["Video production & editing basics","Interactive content creation","LMS administration: Moodle, Canvas","Gamification in learning","Data analysis for learning outcomes"],res:["Adobe Captivate","Moodle Docs","LinkedIn Learning"]},{phase:"Phase 3",title:"Product & Design",months:"Months 8–14",icon:"🎓",tasks:["Curriculum design for digital products","UX design for learning platforms","AI in education tools & applications","Accessibility & inclusive design","Building a learning product from scratch"],res:["Class Central","EdSurge","Learning & the Brain"]},{phase:"Phase 4",title:"EdTech Career",months:"Months 14–18",icon:"🚀",tasks:["Join an EdTech startup or platform","Build portfolio of learning products","Publish a free online course","Network with EdTech community","Target Instructional Designer or L&D Manager roles"],res:["EdTech India","NASSCOM EdTech","LinkedIn L&D Network"]}] },
    journalist: { title:"Journalist / Content Creator", icon:"📰", img:"https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹4L–₹18L", time:"8–14 months", color:"#ef4444", phases:[{phase:"Phase 1",title:"Writing & Storytelling",months:"Months 1–3",icon:"✍️",tasks:["AP & Indian journalism style guides","Inverted pyramid structure","Long-form & investigative techniques","Interviewing & source building","Fact-checking & verification"],res:["Poynter.org","The Hindu Journalism School","Columbia Journalism Review"]},{phase:"Phase 2",title:"Digital Skills",months:"Months 3–7",icon:"📲",tasks:["SEO for journalists","Social media newsgathering","Data journalism & visualisation","Podcast & video production basics","WordPress & CMS management"],res:["Google News Initiative","ProPublica Nerds","ICFJ"]},{phase:"Phase 3",title:"Beat & Brand",months:"Months 7–11",icon:"🎤",tasks:["Choose a beat: tech, finance, health, policy","Build a personal media brand","Develop a newsletter or YouTube channel","Collaborate with established publications","Long-form investigations or documentary work"],res:["Substack","Beehiiv","Wire Magazine India"]},{phase:"Phase 4",title:"Publishing & Growth",months:"Months 11–14",icon:"🚀",tasks:["100+ published articles or pieces","Bylines in established publications","Awards & recognition (Ramnath Goenka, etc.)","Build source network across beats","Target staff writer or senior reporter roles"],res:["The Wire","Scroll.in","Indian Express"]}] },
    lawyer:     { title:"Corporate Lawyer",            icon:"⚖️", img:"https://images.unsplash.com/photo-1589391886645-d51941baf7fb?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹6L–₹35L", time:"60–72 months (LLB)", color:"#0d7a6b", phases:[{phase:"Phase 1",title:"LLB Foundation",months:"Year 1–2",icon:"📚",tasks:["Constitutional law & jurisprudence","Contract law & torts","Criminal law basics","Legal research skills","Moot court participation"],res:["NALSAR","NLU Curriculum","SCC Online"]},{phase:"Phase 2",title:"Specialisation",months:"Year 2–4",icon:"📜",tasks:["Corporate law: M&A, Securities","Intellectual property rights","Taxation law","Alternative dispute resolution","Internship at law firm or company"],res:["Bar & Bench","IndiaCorpLaw","SCC Online"]},{phase:"Phase 3",title:"Practice Skills",months:"Year 4–5",icon:"💼",tasks:["Drafting contracts & legal opinions","Due diligence for M&A transactions","SEBI & RBI regulations","Court appearances & advocacy","Build mentor relationship at top firm"],res:["Chambers & Partners","Legal 500","AZB & Partners Blog"]},{phase:"Phase 4",title:"Qualify & Join Firm",months:"Year 5–6+",icon:"🏆",tasks:["Bar Council enrolment","Crack campus placements at top law firms","Build niche expertise (PE, Startups, FinTech)","Publish legal articles on IndiaCorpLaw","Aspire for partnership track"],res:["Bar Council of India","Chambers India","IndiaCorpLaw"]}] },
    architect:  { title:"Architect",                   icon:"🏛️", img:"https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹5L–₹22L", time:"60–66 months (B.Arch)", color:"#b07d10", phases:[{phase:"Phase 1",title:"B.Arch Foundation",months:"Year 1–2",icon:"✏️",tasks:["Technical drawing & drafting","Architectural history & theory","Building materials & construction","AutoCAD fundamentals","Environmental design basics"],res:["SPA Delhi","CEPT Ahmedabad","AutoDesk AutoCAD"]},{phase:"Phase 2",title:"Design Skills",months:"Year 2–4",icon:"🎨",tasks:["Revit & BIM modelling","Structural & services integration","Urban planning & landscape","Interior architecture","Thesis project development"],res:["Revit Docs","ArchDaily","Archinect"]},{phase:"Phase 3",title:"Internship",months:"Year 4–5",icon:"🏗️",tasks:["2-year internship at registered firm","Construction site supervision","Client presentation skills","Green building: IGBC & LEED","Project documentation & BOQ"],res:["IGBC","COA India","Dezeen"]},{phase:"Phase 4",title:"Registration & Practice",months:"Year 5+",icon:"🏆",tasks:["COA (Council of Architecture) exam","Registered Architect status","Start independent practice or join top firm","Specialise: residential, commercial, or sustainable","Submit to design awards: IIID, IIA"],res:["Council of Architecture India","IIA","India Design Awards"]}] },
    doctor:     { title:"Medical Doctor (MBBS)",        icon:"👨‍⚕️", img:"https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹8L–₹60L", time:"60–72 months (MBBS+PG)", color:"#ef4444", phases:[{phase:"Phase 1",title:"MBBS Basics",months:"Year 1",icon:"🔬",tasks:["Anatomy, Physiology, Biochemistry","Preclinical theory foundations","MBBS competitive exam clearing","Dissection labs","Medical ethics basics"],res:["NEET PG Prep","Marrow App","BD Chaurasia Anatomy"]},{phase:"Phase 2",title:"Clinical Rotations",months:"Year 2–3",icon:"🏥",tasks:["Surgery, Medicine, OBG rotations","Paediatrics & psychiatry","Clinical examination skills","Pathology & microbiology","First aid & emergency response"],res:["Marrow App","Prepladder","Harrison's Medicine"]},{phase:"Phase 3",title:"Internship",months:"Year 4.5–5",icon:"💉",tasks:["Mandatory 1-year rotating internship","Clinical decision making","Patient communication skills","Emergency & ICU exposure","Prepare for NEET PG / USMLE"],res:["Marrow NEET PG","PrepLadder","USMLE World"]},{phase:"Phase 4",title:"Specialisation (MD/MS)",months:"Year 5–7+",icon:"🏆",tasks:["NEET PG cracking for MD/MS","Super-speciality choice (MCh, DM)","Fellowship or research paper","Hospital faculty or private practice","Medical leadership & administration"],res:["MCI (NMC)","Narayana Health","AIIMS Research"]}] },
    gamdev:     { title:"Game Developer",              icon:"🎮", img:"https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹6L–₹26L", time:"12–18 months", color:"#a855f7", phases:[{phase:"Phase 1",title:"Game Dev Fundamentals",months:"Months 1–3",icon:"🎲",tasks:["C# or C++ programming","Unity or Unreal Engine basics","2D game development first","Game design principles","Physics & collision basics"],res:["Unity Learn","Brackeys YouTube","Godot Docs"]},{phase:"Phase 2",title:"Core Game Skills",months:"Months 3–8",icon:"🕹️",tasks:["3D game development in Unity","Shader programming basics","AI for games: pathfinding & FSM","Mobile game optimization","Audio integration & SFX"],res:["Unity Asset Store","GameDev.tv","Catlike Coding"]},{phase:"Phase 3",title:"Specialisation",months:"Months 8–13",icon:"🎯",tasks:["Choose: Mobile, PC, VR, or AR","Multiplayer networking (Photon, Mirror)","Advanced shaders & VFX","Level design & world building","Monetization strategies for mobile"],res:["Photon Engine","Shadertoy","Unity Multiplayer Docs"]},{phase:"Phase 4",title:"Ship & Get Hired",months:"Months 13–18",icon:"🚀",tasks:["Ship 2 games on Google Play / Steam","GitHub game dev portfolio","Game jams (Global Game Jam, Ludum Dare)","Target Junior Unity Developer roles","Build presence on itch.io & LinkedIn"],res:["itch.io","Steam Greenlight","Global Game Jam"]}] },
    mba:        { title:"MBA Graduate",                icon:"🎓", img:"https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹12L–₹60L", time:"24–30 months", color:"#3b82f6", phases:[{phase:"Phase 1",title:"MBA Preparation",months:"Months 1–6",icon:"📚",tasks:["CAT / GMAT / XAT exam preparation","Quant: Arithmetic, Algebra, Geometry","Verbal: RC, CR, Para Jumbles","Work experience strengthening","SOP & recommendation letter preparation"],res:["IMS Learning","TIME Institute","MBA Prep Forum"]},{phase:"Phase 2",title:"Core MBA (Year 1)",months:"Months 6–18",icon:"🏫",tasks:["Finance: Accounting, Corporate Finance","Marketing: Consumer Behaviour, Brand Mgmt","Operations & Supply Chain","Organisational Behaviour","Summer internship placement"],res:["IIM Case Studies","HBS Case Collection","MBA Crystal Ball"]},{phase:"Phase 3",title:"Specialisation (Year 2)",months:"Months 18–24",icon:"🎯",tasks:["Choose specialisation: Finance, Marketing, Ops, HR","Live consulting or research projects","Lateral placements & networking","International exchange programme","Build industry mentor relationships"],res:["Bloomberg","McKinsey Insights","Deloitte Insights"]},{phase:"Phase 4",title:"Final Placement",months:"Months 24–30",icon:"🏆",tasks:["Final placements at IIMs target ₹20L–₹60L+","Strategy or consulting role preparation","Negotiate joining bonus & CTC","First 90 days strategy","Long-term career path planning"],res:["Placement Reports","InsideIIM","MBA Universe"]}] },
    physiother: { title:"Physiotherapist",             icon:"🦾", img:"https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=200&h=80&q=80&auto=format&fit=crop", salary:"₹4L–₹14L", time:"48–60 months (BPT)", color:"#059669", phases:[{phase:"Phase 1",title:"BPT Foundation",months:"Year 1–2",icon:"📚",tasks:["Anatomy & physiology for PT","Kinesiology & biomechanics","Basic physiotherapy techniques","Electrotherapy theory","Clinical observation hours"],res:["IAP India","PT Textbooks","PubMed Research"]},{phase:"Phase 2",title:"Clinical Rotations",months:"Year 2–3",icon:"🏥",tasks:["Musculoskeletal physiotherapy","Neurological rehabilitation","Cardiopulmonary PT","Paediatric physiotherapy","Sports physiotherapy basics"],res:["WCPT Guidelines","Physiopedia","IAP Conferences"]},{phase:"Phase 3",title:"Internship",months:"Year 3.5–4",icon:"💪",tasks:["6-month mandatory internship","Clinical skills consolidation","Patient assessment mastery","Manual therapy techniques","Outcome measure documentation"],res:["Hospital Internship Portal","IAP","Physiopedia"]},{phase:"Phase 4",title:"Specialise & Practice",months:"Year 4–5+",icon:"🚀",tasks:["MPT (Masters) in specialisation","Sports, Neurology, or Paediatrics","Register with IAP/state board","Open clinic or join hospital/sports team","Publish case studies or research"],res:["IAP Membership","Sports Authority of India","NABH Accredited Hospitals"]}] }
  };

  const ROADMAP_TABS = [
    { key:'software', label:'💻 Software Engineer' },
    { key:'data', label:'📊 Data Scientist' },
    { key:'ux', label:'🎨 UX Designer' },
    { key:'pm', label:'📱 Product Manager' },
    { key:'aiml', label:'🤖 AI/ML Engineer' },
    { key:'cloud', label:'☁️ Cloud Architect' },
    { key:'cybersec', label:'🔒 Cybersecurity' },
    { key:'devops', label:'⚙️ DevOps Engineer' },
    { key:'blockchain', label:'⛓️ Blockchain Dev' },
    { key:'fullstack', label:'🌐 Full Stack Dev' },
    { key:'dataanal', label:'📉 Data Analyst' },
    { key:'consultant', label:'💼 Management Consultant' },
    { key:'investment', label:'🏦 Investment Banker' },
    { key:'mktdigital', label:'📲 Digital Marketing' },
    { key:'hr', label:'🤝 HR Business Partner' },
    { key:'finance2', label:'📒 Chartered Accountant' },
    { key:'sustainability', label:'🌱 Sustainability Consultant' },
    { key:'entrepreneur', label:'🚀 Entrepreneur' },
    { key:'teacher', label:'📱 Education Technologist' },
    { key:'journalist', label:'📰 Journalist' },
    { key:'lawyer', label:'⚖️ Corporate Lawyer' },
    { key:'architect', label:'🏛️ Architect' },
    { key:'doctor', label:'👨‍⚕️ Medical Doctor' },
    { key:'gamdev', label:'🎮 Game Developer' },
    { key:'mba', label:'🎓 MBA' },
    { key:'physiother', label:'🦾 Physiotherapist' },
  ];

  // Build tabs
  const tabsEl = document.getElementById('rmTabs') || document.querySelector('.rm-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = '';
    ROADMAP_TABS.forEach((t, i) => {
      const btn = document.createElement('button');
      btn.className = 'rmtab' + (i===0?' on':'');
      btn.dataset.rm = t.key;
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.rmtab').forEach(b=>b.classList.remove('on'));
        btn.classList.add('on');
        renderRM(t.key);
      });
      tabsEl.appendChild(btn);
    });
  }

  // Roadmap search
  const rmSearch = document.getElementById('rmSearchInput');
  if (rmSearch) {
    rmSearch.addEventListener('input', () => {
      const q = rmSearch.value.toLowerCase();
      document.querySelectorAll('.rmtab').forEach(btn => {
        btn.style.display = btn.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  function renderRM(key) {
    const r = ALL_ROADMAPS[key];
    if (!r) return;
    display.innerHTML = `
      <div class="rm-head">
        <div class="rm-head-img"><img src="${r.img}" alt="${r.title}"/></div>
        <div class="rm-head-ico">${r.icon}</div>
        <div>
          <h2>${r.title} Roadmap</h2>
          <div class="rm-meta"><span>💰 ${r.salary}</span><span>⏱ ${r.time}</span></div>
        </div>
      </div>
      <div class="timeline">
        ${r.phases.map((p,i) => `
          <div class="titem reveal" style="--d:${i*.15}s">
            <div class="tmarker" style="background:${r.color};color:#fff">${p.icon}</div>
            <div class="tcontent">
              <div class="thead-row">
                <span class="phase-pill" style="color:${r.color};border-color:${r.color}40">${p.phase}</span>
                <h3>${p.title}</h3>
                <span class="tm-months">${p.months}</span>
              </div>
              <ul class="ttasks">
                ${p.tasks.map(t=>`<li><span class="tarrow" style="color:${r.color}">▸</span>${t}</li>`).join('')}
              </ul>
              <div class="tres">
                <strong>📚</strong>
                ${p.res.map(x=>`<span class="rtag">${x}</span>`).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    display.querySelectorAll('.reveal').forEach(el => revObs.observe(el));
  }

  renderRM('software');
})();
