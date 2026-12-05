(() => {
  'use strict';

  const STORAGE_KEY = 'trail_workspace_v3';

  /* ========================================================================
     Utilities & Date Helpers
     ======================================================================== */

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toISODate(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function offsetISODate(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }

  function todayISO() {
    return offsetISODate(0);
  }

  function parseISODate(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, 12, 0, 0);
  }

  function formatShortDate(iso) {
    const d = parseISODate(iso);
    if (!d) return 'No date';
    const today = todayISO();
    if (iso === today) return 'Today';
    if (iso === offsetISODate(1)) return 'Tomorrow';
    if (iso === offsetISODate(-1)) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatLongDate(iso) {
    const d = parseISODate(iso);
    if (!d) return 'No date selected';
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  function formatRelativeTime(ts) {
    if (!ts) return 'Just now';
    const diffMs = Date.now() - ts;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days === 1) return '1 day ago';
    if (days < 14) return `${days} days ago`;
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeId(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
  }

  function getGreeting() {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }

  /* ========================================================================
     Seed Data
     ======================================================================== */

  const TEAM_MEMBERS = [
    { id: 'u_elena', name: 'Elena Vance', role: 'Product Lead', initials: 'EV', tone: 'sage' },
    { id: 'u_marcus', name: 'Marcus Chen', role: 'Staff Designer', initials: 'MC', tone: 'blue' },
    { id: 'u_nadia', name: 'Nadia Patel', role: 'Frontend Engineer', initials: 'NP', tone: 'sand' },
    { id: 'u_liam', name: 'Liam Brooks', role: 'Content Strategist', initials: 'LB', tone: 'stone' },
    { id: 'u_clara', name: 'Clara Jensen', role: 'Operations Lead', initials: 'CJ', tone: 'clay' }
  ];

  function createSeedState() {
    const now = Date.now();
    const h = 3600 * 1000;
    const d = 24 * h;

    const projects = [
      {
        id: 'p_web',
        name: 'Website Refresh',
        folder: 'Brand & Web',
        description: 'Refine marketing architecture, calm editorial typography, and product tour modules ahead of the Q1 release.',
        status: 'Active',
        tone: 'sage',
        starred: true,
        dueDate: offsetISODate(12),
        updatedAt: now - 3 * h,
        assignees: ['u_elena', 'u_marcus', 'u_nadia']
      },
      {
        id: 'p_spring',
        name: 'Spring Campaign',
        folder: 'Brand & Web',
        description: 'Coordinate launch narrative, customer stories, and subtle visual assets across partner newsletters.',
        status: 'Active',
        tone: 'sand',
        starred: true,
        dueDate: offsetISODate(18),
        updatedAt: now - 1 * d,
        assignees: ['u_liam', 'u_marcus', 'u_elena']
      },
      {
        id: 'p_content',
        name: 'Content System',
        folder: 'Operations',
        description: 'Standardize editorial guidelines, release note templates, and reusable product documentation blocks.',
        status: 'Active',
        tone: 'blue',
        dueDate: offsetISODate(9),
        updatedAt: now - 2 * d,
        assignees: ['u_liam', 'u_elena']
      },
      {
        id: 'p_rituals',
        name: 'Team Rituals',
        folder: 'Operations',
        description: 'Keep weekly design critiques, async Monday check-ins, and monthly retrospectives lightweight and predictable.',
        status: 'Active',
        tone: 'stone',
        dueDate: offsetISODate(6),
        updatedAt: now - 4 * d,
        assignees: ['u_clara', 'u_elena', 'u_nadia']
      },
      {
        id: 'p_onboarding',
        name: 'Client Onboarding',
        folder: 'Operations',
        description: 'Streamline intake checklists, workspace provisioning, and week-one kickoff handbooks for new accounts.',
        status: 'Active',
        tone: 'sage',
        dueDate: offsetISODate(14),
        updatedAt: now - 5 * h,
        assignees: ['u_clara', 'u_marcus']
      },
      {
        id: 'p_personal',
        name: 'Personal Studio',
        folder: 'Personal',
        description: 'Quiet reading queue, quarterly reflection notes, and small interface prototypes outside sprint cycles.',
        status: 'Planning',
        tone: 'blue',
        dueDate: offsetISODate(24),
        updatedAt: now - 6 * d,
        assignees: ['u_elena']
      }
    ];

    const tasks = [
      {
        id: 't_101',
        title: 'Audit navigation typography and spacing scale',
        projectId: 'p_web',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(0),
        priority: 'High',
        status: 'In Progress',
        estimate: '2h',
        updatedAt: now - 45 * 60000,
        unread: true,
        description: 'Review header link hierarchy, dropdown padding, and mobile drawer rhythm across 375px and 1280px viewports.',
        notes: 'Keep letter-spacing neutral and preserve 44px touch targets on mobile.',
        checklist: [
          { id: 'c1', text: 'Measure current nav link contrast and line height', done: true },
          { id: 'c2', text: 'Align mobile drawer spacing tokens', done: true },
          { id: 'c3', text: 'Sign off with Nadia before staging deploy', done: false }
        ],
        attachments: [
          { name: 'nav-type-audit-v3.pdf', size: '1.4 MB' },
          { name: 'header-spacing-spec.fig', size: '3.2 MB' }
        ],
        comments: [
          { id: 'cm1', authorId: 'u_marcus', text: 'Updated the topbar height to 60px in the spec so the search bar breathes.', timestamp: now - 3 * h, system: false },
          { id: 'cm2', authorId: 'u_nadia', text: 'Staging branch is ready whenever the final token values are locked.', timestamp: now - 55 * 60000, system: false }
        ]
      },
      {
        id: 't_102',
        title: 'Finalize hero product tour copy and micro-captions',
        projectId: 'p_web',
        assigneeId: 'u_liam',
        dueDate: offsetISODate(1),
        priority: 'High',
        status: 'In Review',
        estimate: '3h',
        preview: 'mobile-ui',
        updatedAt: now - 2 * h,
        unread: true,
        description: 'Trim the opening headline to under eight words and tighten the three capability callouts beneath the product preview.',
        notes: 'Avoid hype adjectives; lead with clarity and calm execution.',
        checklist: [
          { id: 'c4', text: 'Draft three headline variations', done: true },
          { id: 'c5', text: 'Review captions against final UI screenshots', done: true }
        ],
        attachments: [{ name: 'homepage-copy-deck.md', size: '48 KB' }],
        comments: [
          { id: 'cm3', authorId: 'u_elena', text: 'Option B feels sharpest—let us pair it with the quieter caption underneath.', timestamp: now - 2 * h, system: false }
        ]
      },
      {
        id: 't_103',
        title: 'Build accessible keyboard focus states for pricing table',
        projectId: 'p_web',
        assigneeId: 'u_nadia',
        dueDate: offsetISODate(3),
        priority: 'Medium',
        status: 'To Do',
        estimate: '4h',
        updatedAt: now - 5 * h,
        unread: false,
        description: 'Ensure billing toggle, tier comparison rows, and FAQ disclosures have clear 2px focus rings and logical tab order.',
        notes: 'Verify with VoiceOver on macOS Safari.',
        checklist: [
          { id: 'c6', text: 'Add aria-pressed to billing cycle switch', done: false },
          { id: 'c7', text: 'Test Escape key dismissal on tier tooltips', done: false }
        ],
        attachments: [],
        comments: []
      },
      {
        id: 't_104',
        title: 'Approve Spring Campaign customer case study outline',
        projectId: 'p_spring',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(0),
        priority: 'High',
        status: 'In Review',
        estimate: '1.5h',
        updatedAt: now - 4 * h,
        unread: true,
        description: 'Review interview quotes from Finch Architecture and confirm metrics we are cleared to publish.',
        notes: 'Legal sign-off arrived Tuesday; only headline quote needs confirmation.',
        checklist: [
          { id: 'c8', text: 'Verify customer quote attribution', done: true },
          { id: 'c9', text: 'Confirm launch date with partner team', done: false }
        ],
        attachments: [{ name: 'finch-case-study-draft.docx', size: '610 KB' }],
        comments: [
          { id: 'cm4', authorId: 'u_liam', text: 'Highlighted two pull-quotes on page 2 for your quick read.', timestamp: now - 4 * h, system: false }
        ]
      },
      {
        id: 't_105',
        title: 'Design newsletter header illustrations in muted stone',
        projectId: 'p_spring',
        assigneeId: 'u_marcus',
        dueDate: offsetISODate(4),
        priority: 'Medium',
        status: 'In Progress',
        estimate: '5h',
        preview: 'illustration',
        updatedAt: now - 1 * d,
        unread: false,
        description: 'Create three quiet geometric header frames using our sage, sand, and warm paper palette for the spring dispatch.',
        notes: 'Export 2x PNG and crisp SVG fallback.',
        checklist: [
          { id: 'c10', text: 'Sketch monochrome wireframe concepts', done: true },
          { id: 'c11', text: 'Apply restrained tonal fills', done: false }
        ],
        attachments: [{ name: 'spring-frames-preview.png', size: '1.9 MB' }],
        comments: []
      },
      {
        id: 't_106',
        title: 'Compile partner launch distribution checklist',
        projectId: 'p_spring',
        assigneeId: 'u_clara',
        dueDate: offsetISODate(7),
        priority: 'Low',
        status: 'To Do',
        estimate: '2h',
        updatedAt: now - 2 * d,
        unread: false,
        description: 'Sequence UTM links, partner embargo times, and post-launch reply templates in one shared checklist.',
        notes: '',
        checklist: [],
        attachments: [],
        comments: []
      },
      {
        id: 't_107',
        title: 'Publish modular release notes template v2',
        projectId: 'p_content',
        assigneeId: 'u_liam',
        dueDate: offsetISODate(-1),
        priority: 'Medium',
        status: 'Done',
        estimate: '2h',
        updatedAt: now - 1 * d,
        unread: false,
        description: 'Standardize changelog structure into Summary, Improvements, and Fixes with clear scanning anchors.',
        notes: 'Adopted across product and engineering teams.',
        checklist: [
          { id: 'c12', text: 'Share template in Content System folder', done: true },
          { id: 'c13', text: 'Archive deprecated v1 doc', done: true }
        ],
        attachments: [{ name: 'changelog-template-v2.md', size: '19 KB' }],
        comments: [
          { id: 'cm5', authorId: 'u_clara', text: 'Super clean—already used this for November release notes.', timestamp: now - 1 * d, system: false }
        ]
      },
      {
        id: 't_108',
        title: 'Consolidate component naming glossary',
        projectId: 'p_content',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(2),
        priority: 'Medium',
        status: 'In Progress',
        estimate: '2.5h',
        updatedAt: now - 8 * h,
        unread: false,
        description: 'Align design token names between Figma variables, CSS custom properties, and documentation pages.',
        notes: 'Focus on status badges and neutral surface tokens first.',
        checklist: [
          { id: 'c14', text: 'Audit surface token names', done: true },
          { id: 'c15', text: 'Update status pill naming table', done: false }
        ],
        attachments: [],
        comments: []
      },
      {
        id: 't_109',
        title: 'Prepare Friday design critique agenda and prompts',
        projectId: 'p_rituals',
        assigneeId: 'u_clara',
        dueDate: offsetISODate(1),
        priority: 'Medium',
        status: 'To Do',
        estimate: '1h',
        updatedAt: now - 6 * h,
        unread: false,
        description: 'Collect two work-in-progress explorations from Marcus and Nadia and circulate 15-minute review slots.',
        notes: 'Keep sessions camera-optional and feedback written in threads.',
        checklist: [
          { id: 'c16', text: 'Confirm presenters for Friday', done: true },
          { id: 'c17', text: 'Post pre-read links 24h ahead', done: false }
        ],
        attachments: [],
        comments: [
          { id: 'cm6', authorId: 'u_marcus', text: 'I can share the onboarding empty-state explorations first.', timestamp: now - 5 * h, system: false }
        ]
      },
      {
        id: 't_110',
        title: 'Archive Q4 retrospective action items',
        projectId: 'p_rituals',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(-3),
        priority: 'Low',
        status: 'Done',
        estimate: '1h',
        updatedAt: now - 3 * d,
        unread: false,
        description: 'Close completed action items from Q4 retro and carry over two focus-block improvements into December.',
        notes: '',
        checklist: [],
        attachments: [],
        comments: []
      },
      {
        id: 't_111',
        title: 'Automate kickoff welcome packet for new studio clients',
        projectId: 'p_onboarding',
        assigneeId: 'u_clara',
        dueDate: offsetISODate(2),
        priority: 'High',
        status: 'In Progress',
        estimate: '3.5h',
        updatedAt: now - 3 * h,
        unread: false,
        description: 'Bundle intake questionnaire, milestone calendar, and communication norms into one clean onboarding PDF.',
        notes: 'Include timezone preference field in intake.',
        checklist: [
          { id: 'c18', text: 'Draft intake questions', done: true },
          { id: 'c19', text: 'Review PDF print margins', done: false }
        ],
        attachments: [{ name: 'client-welcome-packet.pdf', size: '940 KB' }],
        comments: [
          { id: 'cm7', authorId: 'u_elena', text: 'Looks crisp—let us test it with the Alderbrook kickoff next Tuesday.', timestamp: now - 3 * h, system: false }
        ]
      },
      {
        id: 't_112',
        title: 'Review Alderbrook workspace permissions before kickoff',
        projectId: 'p_onboarding',
        assigneeId: 'u_nadia',
        dueDate: offsetISODate(5),
        priority: 'Medium',
        status: 'To Do',
        estimate: '1.5h',
        updatedAt: now - 1 * d,
        unread: false,
        description: 'Verify guest member roles, project visibility boundaries, and notification defaults for external stakeholders.',
        notes: '',
        checklist: [],
        attachments: [],
        comments: []
      },
      {
        id: 't_113',
        title: 'Draft monthly studio reflection and reading notes',
        projectId: 'p_personal',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(6),
        priority: 'Low',
        status: 'To Do',
        estimate: '1.5h',
        updatedAt: now - 2 * d,
        unread: false,
        description: 'Synthesize highlights from two architecture essays and note workflow experiments to try in January.',
        notes: 'Best done during Saturday morning quiet hours.',
        checklist: [],
        attachments: [],
        comments: []
      },
      {
        id: 't_114',
        title: 'Prototype minimal keyboard-first command palette',
        projectId: 'p_personal',
        assigneeId: 'u_elena',
        dueDate: offsetISODate(-2),
        priority: 'Low',
        status: 'Done',
        estimate: '3h',
        preview: 'dashboard-ui',
        updatedAt: now - 2 * d,
        unread: false,
        description: 'Experiment with single-key navigation and instant task jumping without heavy modal overlays.',
        notes: 'Inspired the `/` and `1–6` shortcuts now in Trail.',
        checklist: [],
        attachments: [],
        comments: []
      }
    ];

    const notifications = [
      { id: 'n1', title: 'Nadia Patel commented on Audit navigation typography', taskId: 't_101', time: '55m ago', unread: true },
      { id: 'n2', title: 'Finalize hero product tour copy moved to In Review', taskId: 't_102', time: '2h ago', unread: true },
      { id: 'n3', title: 'Liam Brooks shared a draft in Spring Campaign', taskId: 't_104', time: '4h ago', unread: true },
      { id: 'n4', title: 'Clara Jensen completed Release notes template v2', taskId: 't_107', time: '1 day ago', unread: false }
    ];

    return {
      activeView: 'overview',
      workspaceFilter: 'all',
      selectedProjectFolder: 'all',
      projectStatusFilter: 'all',
      projectSortBy: 'updated',
      selectedInboxTaskId: 't_101',
      activeFocusTaskId: 't_101',
      inboxTab: 'all',
      inboxSearch: '',
      calendarMonth: (() => {
        const t = new Date();
        return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}`;
      })(),
      miniCalendarMonth: (() => {
        const t = new Date();
        return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}`;
      })(),
      selectedCalendarDate: todayISO(),
      globalSearch: '',
      boardFiltersVisible: false,
      listFilters: {
        status: 'all',
        priority: 'all',
        project: 'all',
        assignee: 'all',
        sortBy: 'dueDate',
        onlyMine: false
      },
      boardFilters: {
        project: 'all',
        priority: 'all',
        assignee: 'all'
      },
      userProfile: {
        id: 'u_elena',
        name: 'Elena Vance',
        role: 'Product Lead',
        defaultView: 'overview',
        focusMinutesLogged: 1120 // 18h 40m
      },
      teamMembers: [...TEAM_MEMBERS],
      projects,
      tasks,
      notifications
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.projects)) {
        return createSeedState();
      }
      if (Array.isArray(parsed.teamMembers)) {
        TEAM_MEMBERS.splice(0, TEAM_MEMBERS.length, ...parsed.teamMembers);
      }
      return parsed;
    } catch {
      return createSeedState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }

  /* ========================================================================
     Focus Timer State (in-memory interval)
     ======================================================================== */

  const timerState = {
    secondsLeft: 25 * 60,
    running: false,
    intervalId: null
  };

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${pad2(m)}:${pad2(s)}`;
  }

  /* ========================================================================
     DOM References
     ======================================================================== */

  const appShell = document.getElementById('appShell');
  const sidebarEl = document.getElementById('sidebar');
  const sidebarNav = document.getElementById('sidebarNav');
  const mainContent = document.getElementById('mainContent');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const globalSearchClear = document.getElementById('globalSearchClear');
  const notificationsBtn = document.getElementById('notificationsBtn');
  const notificationsPopover = document.getElementById('notificationsPopover');
  const profileBtn = document.getElementById('profileBtn');
  const profileMenu = document.getElementById('profileMenu');
  const floatingRowMenu = document.getElementById('floatingRowMenu');
  const toastRegion = document.getElementById('toastRegion');

  // Modals
  const taskModalBackdrop = document.getElementById('taskModalBackdrop');
  const taskForm = document.getElementById('taskForm');
  const projectModalBackdrop = document.getElementById('projectModalBackdrop');
  const projectForm = document.getElementById('projectForm');
  const helpModalBackdrop = document.getElementById('helpModalBackdrop');
  const inviteModalBackdrop = document.getElementById('inviteModalBackdrop');
  const inviteForm = document.getElementById('inviteForm');
  const taskDetailModalBackdrop = document.getElementById('taskDetailModalBackdrop');
  const taskDetailModalBody = document.getElementById('taskDetailModalBody');

  let lastFocusedBeforeModal = null;
  let draggedTaskId = null;
  let floatingMenuTaskId = null;
  let activeDetailTaskId = null;

  /* ========================================================================
     Lookup & Filtering Helpers
     ======================================================================== */

  function getTeamMembers() {
    return Array.isArray(state.teamMembers) && state.teamMembers.length ? state.teamMembers : TEAM_MEMBERS;
  }

  function getMember(id) {
    const members = getTeamMembers();
    return members.find((m) => m.id === id) || members[0];
  }

  function getProject(id) {
    return state.projects.find((p) => p.id === id) || state.projects[0] || { id: '', name: 'Unassigned', folder: 'Operations', tone: 'stone' };
  }

  function getVisibleProjects() {
    const q = state.globalSearch.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (state.workspaceFilter !== 'all' && p.folder !== state.workspaceFilter) return false;
      if (q) {
        const match = p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.folder.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }

  function getWorkspaceProjectIds() {
    if (state.workspaceFilter === 'all') return null;
    return new Set(state.projects.filter((p) => p.folder === state.workspaceFilter).map((p) => p.id));
  }

  function matchesGlobalSearch(task) {
    const q = state.globalSearch.trim().toLowerCase();
    if (!q) return true;
    const project = getProject(task.projectId);
    const assignee = getMember(task.assigneeId);
    const commentText = (task.comments || []).map((c) => c.text).join(' ').toLowerCase();
    return (
      task.title.toLowerCase().includes(q) ||
      (task.description || '').toLowerCase().includes(q) ||
      project.name.toLowerCase().includes(q) ||
      assignee.name.toLowerCase().includes(q) ||
      commentText.includes(q)
    );
  }

  function getWorkspaceTasks() {
    const allowedProjects = getWorkspaceProjectIds();
    return state.tasks.filter((t) => {
      if (allowedProjects && !allowedProjects.has(t.projectId)) return false;
      return matchesGlobalSearch(t);
    });
  }

  function getProjectStats(projectId) {
    const tasks = state.tasks.filter((t) => t.projectId === projectId);
    const done = tasks.filter((t) => t.status === 'Done').length;
    const total = tasks.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, pct };
  }

  function statusBadgeClass(status) {
    switch (status) {
      case 'In Progress': return 'badge--progress';
      case 'In Review': return 'badge--review';
      case 'Done': return 'badge--done';
      default: return 'badge--todo';
    }
  }

  function priorityBadgeClass(priority) {
    switch (priority) {
      case 'High': return 'priority-badge--high';
      case 'Medium': return 'priority-badge--medium';
      default: return 'priority-badge--low';
    }
  }

  function isOverdue(task) {
    return task.status !== 'Done' && task.dueDate && task.dueDate < todayISO();
  }

  function renderAvatar(member, sizeClass = '') {
    return `<span class="avatar ${sizeClass} avatar--${member.tone}" title="${escapeHtml(member.name)}">${escapeHtml(member.initials)}</span>`;
  }

  function renderAvatarStack(memberIds) {
    const list = (memberIds || []).slice(0, 4).map((id) => renderAvatar(getMember(id), 'avatar--xs')).join('');
    const extra = (memberIds || []).length > 4
      ? `<span class="avatar avatar--xs avatar--stone">+${memberIds.length - 4}</span>`
      : '';
    return `<span class="avatar-stack">${list}${extra}</span>`;
  }

  function renderCheckSvg() {
    return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  }

  /* ========================================================================
     Toasts
     ======================================================================== */

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
    toastRegion.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3000);
  }

  /* ========================================================================
     Sidebar & Topbar Sync
     ======================================================================== */

  function syncChrome() {
    // Active nav item
    document.querySelectorAll('.sidebar-nav .nav-item').forEach((btn) => {
      const view = btn.dataset.view;
      const active = view === state.activeView;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    // View tabs
    document.querySelectorAll('.view-tab').forEach((tab) => {
      const active = tab.dataset.view === state.activeView;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    // Counts
    const visibleProjects = getVisibleProjects();
    const myTasksCount = state.tasks.filter((t) => t.assigneeId === state.userProfile.id && t.status !== 'Done').length;
    const notifUnread = state.notifications.filter((n) => n.unread).length;

    const navProj = document.getElementById('navProjectsCount');
    if (navProj) navProj.textContent = visibleProjects.length;
    const navTasks = document.getElementById('navTasksCount');
    if (navTasks) navTasks.textContent = myTasksCount;

    const notifBadge = document.getElementById('notifBadge');
    notifBadge.textContent = notifUnread;
    notifBadge.hidden = notifUnread === 0;

    // Workspace switcher items in profile menu
    document.querySelectorAll('#profileMenu [data-workspace]').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.workspace === state.workspaceFilter);
    });

    // Profile name & initials
    const initials = state.userProfile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || 'EV';
    document.getElementById('topbarProfileName').textContent = state.userProfile.name;
    document.getElementById('topbarProfileRole').textContent = state.userProfile.role;
    document.getElementById('topbarProfileAvatar').textContent = initials;

    // Search clear button
    globalSearchClear.hidden = state.globalSearch.trim().length === 0;

    // Focus timer task
    const focusTask = (state.activeFocusTaskId && state.tasks.find((t) => t.id === state.activeFocusTaskId))
      || state.tasks.find((t) => t.status !== 'Done' && t.assigneeId === state.userProfile.id)
      || state.tasks.find((t) => t.status !== 'Done');
    document.getElementById('sidebarFocusTask').textContent = focusTask ? focusTask.title : 'All tasks completed';
    document.getElementById('sidebarTimerDisplay').textContent = formatTimer(timerState.secondsLeft);
    document.getElementById('sidebarTimerToggle').textContent = timerState.running ? 'Pause Focus' : 'Start Focus';
    document.getElementById('sidebarFocusDot').classList.toggle('is-running', timerState.running);

    renderNotificationsPopover();
  }

  function renderNotificationsPopover() {
    const listEl = document.getElementById('notificationsList');
    if (!state.notifications.length) {
      listEl.innerHTML = `<div class="empty-state" style="padding:24px 16px;"><p>You are all caught up.</p></div>`;
      return;
    }
    listEl.innerHTML = state.notifications.map((n) => `
      <button class="notif-item ${n.unread ? 'is-unread' : ''}" type="button" data-notif-id="${escapeHtml(n.id)}" data-task-id="${escapeHtml(n.taskId || '')}">
        <span class="notif-unread-dot ${n.unread ? '' : 'is-read'}"></span>
        <span class="notif-item-body">
          <span class="notif-item-title">${escapeHtml(n.title)}</span>
          <span class="notif-item-time">${escapeHtml(n.time)}</span>
        </span>
      </button>
    `).join('');
  }

  /* ========================================================================
     View 1: Overview Dashboard
     ======================================================================== */

  function renderOverview() {
    const tasks = getWorkspaceTasks();
    const projects = getVisibleProjects();
    const completedCount = tasks.filter((t) => t.status === 'Done').length;
    const activeProjectsCount = projects.filter((p) => p.status === 'Active' || p.status === 'Planning').length;
    const upcomingCount = tasks.filter((t) => t.status !== 'Done' && t.dueDate && t.dueDate <= offsetISODate(7)).length;
    const focusHours = Math.floor(state.userProfile.focusMinutesLogged / 60);
    const focusMins = state.userProfile.focusMinutesLogged % 60;

    const focusTask = tasks.find((t) => t.status === 'In Progress' && t.assigneeId === state.userProfile.id)
      || tasks.find((t) => t.status !== 'Done')
      || null;

    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    const priorityTasks = [...tasks]
      .sort((a, b) => {
        if ((a.status === 'Done') !== (b.status === 'Done')) return a.status === 'Done' ? 1 : -1;
        if (priorityRank[a.priority] !== priorityRank[b.priority]) return priorityRank[a.priority] - priorityRank[b.priority];
        return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      })
      .slice(0, 7);

    // Recent messages across workspace
    const recentComments = [];
    tasks.forEach((task) => {
      (task.comments || []).forEach((c) => {
        if (!c.system) {
          recentComments.push({
            taskId: task.id,
            taskTitle: task.title,
            author: getMember(c.authorId),
            text: c.text,
            timestamp: c.timestamp
          });
        }
      });
    });
    recentComments.sort((a, b) => b.timestamp - a.timestamp);

    const firstName = state.userProfile.name.split(' ')[0] || 'there';
    const featuredProjects = [...projects].sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0)).slice(0, 2);
    const activeFocusId = state.activeFocusTaskId || (focusTask ? focusTask.id : '');
    const timeProjects = featuredProjects.length ? featuredProjects : projects.slice(0, 2);

    return `
      <div class="overview-hero">
        <div>
          <h1 class="view-title">${getGreeting()}, ${escapeHtml(firstName)}</h1>
          <p class="view-subtitle">Active projects, today's tasks, focus time, schedule, and team messages.</p>
        </div>

        ${focusTask ? `
          <div class="focus-banner">
            <span class="focus-banner-tag">Today's Focus</span>
            <div>
              <div class="focus-banner-title">${escapeHtml(focusTask.title)}</div>
              <div class="focus-banner-meta">${escapeHtml(getProject(focusTask.projectId).name)} · ${escapeHtml(focusTask.estimate || '1h')} · Due ${escapeHtml(formatShortDate(focusTask.dueDate))}</div>
            </div>
            <button class="btn btn-sm btn-secondary" type="button" data-open-inbox="${escapeHtml(focusTask.id)}">Open</button>
          </div>
        ` : ''}
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Completed Tasks</span>
            <span class="kpi-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </span>
          </div>
          <div class="kpi-value">${completedCount} <span style="font-size:13px;font-weight:500;color:var(--text-muted)">/ ${tasks.length}</span></div>
          <div class="kpi-foot"><span class="trend-pill">+3 this week</span><span>steady pace</span></div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Active Projects</span>
            <span class="kpi-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
            </span>
          </div>
          <div class="kpi-value">${activeProjectsCount}</div>
          <div class="kpi-foot"><span class="trend-pill trend-pill--neutral">${projects.length} total</span><span>across folders</span></div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Focus Time</span>
            <span class="kpi-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </span>
          </div>
          <div class="kpi-value">${focusHours}h ${pad2(focusMins)}m</div>
          <div class="kpi-foot"><span class="trend-pill">Deep work</span><span>logged this week</span></div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Upcoming Deadlines</span>
            <span class="kpi-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
            </span>
          </div>
          <div class="kpi-value">${upcomingCount}</div>
          <div class="kpi-foot"><span class="trend-pill trend-pill--neutral">Next 7 days</span><span>open milestones</span></div>
        </div>
      </div>

      <div class="overview-grid">
        <!-- Column 1: Prominent Project Cards (matching reference left column) -->
        <div class="overview-col">
          ${featuredProjects.map((p, idx) => {
            const stats = getProjectStats(p.id);
            const pTasks = state.tasks.filter((t) => t.projectId === p.id);
            const isComplete = stats.total > 0 && stats.done === stats.total;
            const statusText = isComplete ? 'Completed' : (p.status === 'Active' ? 'In Progress' : p.status);
            const hasHigh = pTasks.some((t) => t.priority === 'High' && t.status !== 'Done');
            const priorityText = hasHigh ? 'High' : 'Medium';
            const initials = p.name.split(/\s+/).slice(0, 2).map((s) => s[0]).join('').toUpperCase();
            const tags = [p.folder, stats.pct >= 50 ? 'On Track' : 'Sprint'].slice(0, 2);

            return `
              <article class="dash-card dash-project-card">
                <div class="dash-proj-head">
                  <div class="dash-proj-brand">
                    <span class="dash-proj-logo ${idx === 0 ? 'dash-proj-logo--dark' : ''}">${escapeHtml(initials)}</span>
                    <div>
                      <h2 class="dash-proj-title" data-filter-project="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h2>
                      <div class="dash-proj-sub">${escapeHtml(p.folder)}</div>
                    </div>
                  </div>
                  <button class="icon-btn icon-btn--sm" type="button" data-edit-project="${escapeHtml(p.id)}" aria-label="Edit ${escapeHtml(p.name)}">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                  </button>
                </div>

                <div class="dash-proj-status-row">
                  <span class="dash-status-pill ${isComplete ? 'dash-status-pill--done' : ''}">${escapeHtml(statusText)}</span>
                  <span class="dash-priority-box ${hasHigh ? 'dash-priority-box--high' : ''}">${escapeHtml(priorityText)}</span>
                </div>

                <div>
                  <div class="progress-row">
                    <span class="dash-task-done-label">Task Done: <strong>${stats.done}</strong> / ${stats.total}</span>
                    <span>${stats.pct}%</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${stats.pct}%"></div>
                  </div>
                </div>

                <div class="dash-tags-row">
                  ${tags.map((tag) => `<span class="dash-tag-chip">${escapeHtml(tag)}</span>`).join('')}
                </div>

                <div>${renderAvatarStack(p.assignees)}</div>

                <div class="dash-proj-foot">
                  <span class="due-pill">Due Date: ${escapeHtml(formatShortDate(p.dueDate))}</span>
                  <button class="dash-star-btn ${p.starred ? 'is-starred' : ''}" type="button" data-star-project="${escapeHtml(p.id)}" aria-label="Pin ${escapeHtml(p.name)}" aria-pressed="${!!p.starred}">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="${p.starred ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  </button>
                </div>
              </article>
            `;
          }).join('') || `
            <div class="dash-card empty-state">
              <h3>No matching projects</h3>
              <p>Clear your search or create a project to display here.</p>
            </div>
          `}
        </div>

        <!-- Column 2: Numbered My Tasks + Focus Time Manage -->
        <div class="overview-col">
          <section class="dash-card">
            <div class="dash-card-head">
              <h2 class="dash-card-title">My Tasks <span>(${pad2(priorityTasks.length)})</span></h2>
              <button class="btn-link" type="button" data-nav-view="list">View all</button>
            </div>
            <div class="dash-mytasks-list">
              ${priorityTasks.map((t, i) => {
                const done = t.status === 'Done';
                const attCount = (t.attachments || []).length;
                const chkCount = (t.checklist || []).length;
                return `
                  <div class="dash-task-row">
                    <span class="dash-task-num">${pad2(i + 1)}</span>
                    <button class="dash-task-title-btn ${done ? 'is-done' : ''}" type="button" data-open-inbox="${escapeHtml(t.id)}">${escapeHtml(t.title)}</button>
                    ${(attCount || chkCount) ? `
                      <span class="dash-task-counts">
                        ${attCount ? `<span>${attCount} <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg></span>` : ''}
                        ${chkCount ? `<span>${chkCount} <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span>` : ''}
                      </span>
                    ` : ''}
                    <button class="dash-circle-check ${done ? 'is-checked' : ''}" type="button" data-toggle-task="${escapeHtml(t.id)}" aria-label="Toggle ${escapeHtml(t.title)}" aria-pressed="${done}">
                      ${renderCheckSvg()}
                    </button>
                  </div>
                `;
              }).join('') || `
                <div class="empty-state" style="padding:20px 10px;">
                  <p style="margin:0;">No tasks match your search.</p>
                </div>
              `}
            </div>
          </section>

          <section class="dash-card">
            ${timeProjects.map((p, pIdx) => {
              const pTasks = tasks.filter((t) => t.projectId === p.id && t.status !== 'Done').slice(0, pIdx === 0 ? 1 : 3);
              if (!pTasks.length && pIdx > 0) return '';
              return `
                <div class="dash-time-group-head ${pIdx > 0 ? 'dash-time-group-head--spaced' : ''}">
                  <span>${escapeHtml(p.name)}</span>
                  <button class="icon-btn icon-btn--sm" type="button" data-filter-project="${escapeHtml(p.id)}" aria-label="Open ${escapeHtml(p.name)} tasks">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                  </button>
                </div>
                ${pTasks.map((t) => {
                  const isActive = t.id === activeFocusId;
                  const isRunning = isActive && timerState.running;
                  const timeStr = isActive
                    ? `${Math.floor(timerState.secondsLeft / 60)}m ${pad2(timerState.secondsLeft % 60)}s`
                    : `${escapeHtml(t.estimate || '30m')}`;
                  return `
                    <div class="dash-time-row ${isActive ? 'is-active' : ''}">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3M12 2v3"/></svg>
                      <span class="dash-time-title">${escapeHtml(t.title)}</span>
                      <span class="dash-time-val" ${isActive ? 'id="dashActiveTimeVal"' : ''}>${timeStr}</span>
                      <button class="dash-play-btn ${isActive ? 'is-active' : ''}" type="button" data-focus-play="${escapeHtml(t.id)}" aria-label="${isRunning ? 'Pause' : 'Start'} focus on ${escapeHtml(t.title)}">
                        ${isRunning
                          ? `<svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
                          : `<svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`
                        }
                      </button>
                    </div>
                  `;
                }).join('')}
              `;
            }).join('')}
          </section>
        </div>

        <!-- Column 3: Calendar Preview + Messages -->
        <div class="overview-col overview-col--right">
          <section class="dash-card">
            ${renderMiniCalendar()}
          </section>

          <section class="dash-card">
            <div class="dash-card-head">
              <h2 class="dash-card-title">Messages</h2>
              <button class="btn-link" type="button" data-nav-view="list">All tasks</button>
            </div>
            <div class="activity-feed">
              ${recentComments.slice(0, 4).map((item) => `
                <button class="activity-item" type="button" data-open-inbox="${escapeHtml(item.taskId)}">
                  ${renderAvatar(item.author, 'avatar--sm')}
                  <span class="activity-body">
                    <span class="activity-top">
                      <span class="activity-author">${escapeHtml(item.author.name)}</span>
                      <span class="activity-time">${escapeHtml(formatRelativeTime(item.timestamp))}</span>
                    </span>
                    <p class="activity-text">${escapeHtml(item.text)}</p>
                  </span>
                </button>
              `).join('') || `<p style="margin:0;color:var(--text-muted);font-size:13px;">No recent team messages.</p>`}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderMiniCalendar() {
    const monthStr = state.miniCalendarMonth || (() => {
      const n = new Date();
      return `${n.getFullYear()}-${pad2(n.getMonth() + 1)}`;
    })();
    const [year, monthNum] = monthStr.split('-').map(Number);
    const month = monthNum - 1;
    const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const taskDates = new Set(state.tasks.filter((t) => t.status !== 'Done' && t.dueDate).map((t) => t.dueDate));
    const today = todayISO();

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ num: prevDays - i, outside: true, iso: '' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${pad2(month + 1)}-${pad2(d)}`;
      cells.push({ num: d, outside: false, iso });
    }
    let nextNum = 1;
    while (cells.length % 7 !== 0) {
      cells.push({ num: nextNum++, outside: true, iso: '' });
    }

    return `
      <div class="mini-cal-head">
        <strong>${escapeHtml(monthLabel)}</strong>
        <div class="mini-cal-arrows">
          <button class="mini-cal-arrow-btn" type="button" id="miniCalPrevBtn" aria-label="Previous month">&lsaquo;</button>
          <button class="mini-cal-arrow-btn" type="button" id="miniCalNextBtn" aria-label="Next month">&rsaquo;</button>
        </div>
      </div>
      <div class="mini-cal-grid">
        ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => `<div class="mini-cal-dow">${d}</div>`).join('')}
        ${cells.map((c) => {
          const isToday = c.iso === today;
          const hasTask = c.iso && taskDates.has(c.iso);
          return `
            <button
              class="mini-cal-day ${c.outside ? 'is-outside' : ''} ${isToday ? 'is-today' : ''} ${hasTask ? 'has-task' : ''}"
              type="button"
              ${c.iso ? `data-jump-calendar="${c.iso}"` : 'disabled'}
              aria-label="${c.iso || 'Other month'}"
            >${pad2(c.num)}</button>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ========================================================================
     View 2: Projects & Workflows Gallery (Floe-Inspired Monochrome)
     ======================================================================== */

  function renderProjectCoverSvg(tone, idx = 0) {
    const variants = [
      `
        <svg class="project-cover-pattern" viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 68 Q 70 30, 155 56 T 320 42 L320 96 L0 96 Z" fill="currentColor" opacity="0.08"/>
          <path d="M0 78 Q 95 54, 195 72 T 320 62" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.28"/>
          <circle cx="256" cy="30" r="16" fill="currentColor" opacity="0.09"/>
        </svg>
      `,
      `
        <svg class="project-cover-pattern" viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
          <rect x="24" y="22" width="58" height="44" rx="8" fill="currentColor" opacity="0.07"/>
          <rect x="96" y="14" width="76" height="58" rx="8" fill="currentColor" opacity="0.1"/>
          <path d="M0 74 Q 110 46, 220 64 T 320 48" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.25"/>
        </svg>
      `,
      `
        <svg class="project-cover-pattern" viewBox="0 0 320 96" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="80" cy="48" r="34" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.18"/>
          <circle cx="80" cy="48" r="20" fill="currentColor" opacity="0.07"/>
          <path d="M140 82 L205 26 L270 82 Z" fill="currentColor" opacity="0.07"/>
          <path d="M180 82 L245 34 L310 82 Z" fill="currentColor" opacity="0.05"/>
        </svg>
      `
    ];
    return variants[idx % variants.length];
  }

  function renderProjectsGallery() {
    const baseProjects = getVisibleProjects();
    const folders = [
      { key: 'Brand & Web', name: 'Brand & Web', tone: 'stone' },
      { key: 'Operations', name: 'Operations', tone: 'blue' },
      { key: 'Personal', name: 'Personal', tone: 'sand' }
    ];

    const statusFilter = state.projectStatusFilter || 'all';
    const sortBy = state.projectSortBy || 'updated';

    let filteredProjects = baseProjects.filter((p) => {
      if (state.selectedProjectFolder !== 'all' && p.folder !== state.selectedProjectFolder) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });

    filteredProjects = [...filteredProjects].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress') return getProjectStats(b.id).pct - getProjectStats(a.id).pct;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Projects &amp; Workflows</h1>
        </div>
        <div class="gallery-filter-row">
          <select class="filter-select" id="projectStatusFilter" aria-label="Filter projects by status">
            <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Status: All</option>
            <option value="Active" ${statusFilter === 'Active' ? 'selected' : ''}>Active</option>
            <option value="Planning" ${statusFilter === 'Planning' ? 'selected' : ''}>Planning</option>
            <option value="On Hold" ${statusFilter === 'On Hold' ? 'selected' : ''}>On Hold</option>
            <option value="Completed" ${statusFilter === 'Completed' ? 'selected' : ''}>Completed</option>
          </select>
          <select class="filter-select" id="projectFolderSelect" aria-label="Filter projects by folder">
            <option value="all" ${state.selectedProjectFolder === 'all' ? 'selected' : ''}>Folder: All</option>
            ${folders.map((f) => `<option value="${escapeHtml(f.key)}" ${state.selectedProjectFolder === f.key ? 'selected' : ''}>${escapeHtml(f.name)}</option>`).join('')}
          </select>
          <select class="filter-select" id="projectSortBy" aria-label="Sort projects">
            <option value="updated" ${sortBy === 'updated' ? 'selected' : ''}>Sort: Updated</option>
            <option value="progress" ${sortBy === 'progress' ? 'selected' : ''}>Sort: Progress</option>
            <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Sort: Name</option>
          </select>
          <button class="btn btn-sm btn-primary" type="button" id="galleryAddProjectBtn">+ New Project</button>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Folders <span class="count-pill">${folders.length}</span></h2>
        ${state.selectedProjectFolder !== 'all' ? `<button class="btn-link" type="button" data-select-folder="all">Show all folders</button>` : ''}
      </div>
      <div class="folders-grid">
        ${folders.map((f) => {
          const items = baseProjects.filter((p) => p.folder === f.key);
          const contributors = [...new Set(items.flatMap((p) => p.assignees || []))];
          const selected = state.selectedProjectFolder === f.key;
          return `
            <button class="folder-card folder-card--${f.tone} ${selected ? 'is-selected' : ''}" type="button" data-select-folder="${escapeHtml(f.key)}">
              <div class="folder-head">
                <h3 class="folder-title">${escapeHtml(f.name)}</h3>
                <span class="folder-dots" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                </span>
              </div>
              <div class="folder-foot">
                ${renderAvatarStack(contributors)}
                <span>${items.length} ${items.length === 1 ? 'item' : 'items'}</span>
              </div>
            </button>
          `;
        }).join('')}
        <button class="folder-add-slot" type="button" id="folderAddSlotBtn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          <span>New Project</span>
        </button>
      </div>

      <div class="gallery-toolbar">
        <h2 class="section-title">Projects <span class="count-pill">${filteredProjects.length}</span></h2>
        <div class="filter-pills">
          <button class="filter-pill ${state.selectedProjectFolder === 'all' ? 'is-active' : ''}" type="button" data-select-folder="all">All</button>
          ${folders.map((f) => `
            <button class="filter-pill ${state.selectedProjectFolder === f.key ? 'is-active' : ''}" type="button" data-select-folder="${escapeHtml(f.key)}">${escapeHtml(f.name)}</button>
          `).join('')}
        </div>
      </div>

      ${filteredProjects.length ? `
        <div class="projects-grid">
          ${filteredProjects.map((p, idx) => {
            const stats = getProjectStats(p.id);
            return `
              <article class="card project-card">
                <div class="project-cover project-cover--${escapeHtml(p.tone || 'stone')}">
                  ${renderProjectCoverSvg(p.tone, idx)}
                  <span class="project-cover-folder">${escapeHtml(p.folder)}</span>
                  <button class="icon-btn icon-btn--sm project-cover-edit" type="button" data-edit-project="${escapeHtml(p.id)}" aria-label="Edit ${escapeHtml(p.name)}" title="Edit project">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                  </button>
                </div>
                <div class="project-body">
                  <div class="project-meta-top">
                    <span>${escapeHtml(formatRelativeTime(p.updatedAt))}</span>
                    <span class="project-status-dot" aria-hidden="true"></span>
                    <span>${escapeHtml(p.status)}</span>
                    <span style="margin-left:auto;">Due ${escapeHtml(formatShortDate(p.dueDate))}</span>
                  </div>
                  <h3 class="project-title" data-filter-project="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h3>
                  <p class="project-desc">${escapeHtml(p.description)}</p>
                  <div class="progress-row">
                    <span>${stats.done}/${stats.total} tasks</span>
                    <strong>${stats.pct}%</strong>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${stats.pct}%"></div>
                  </div>
                  <div class="project-footer">
                    ${renderAvatarStack(p.assignees)}
                    <div class="project-tool-chips">
                      <button class="btn btn-xs btn-ghost" type="button" data-add-task-project="${escapeHtml(p.id)}">+ Task</button>
                      <button class="btn btn-xs btn-secondary" type="button" data-filter-project="${escapeHtml(p.id)}">Tasks</button>
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card empty-state">
          <div class="empty-state-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
          </div>
          <h3>No projects match these filters</h3>
          <p>Try resetting your folder or status filters, or create a new project.</p>
          <button class="btn btn-secondary" type="button" data-select-folder="all">Show all projects</button>
        </div>
      `}
    `;
  }

  /* ========================================================================
     View 3: Detailed List View (CRM-Inspired Table)
     ======================================================================== */

  function getFilteredListTasks() {
    const f = state.listFilters;
    const base = getWorkspaceTasks();
    const priorityOrder = { High: 0, Medium: 1, Low: 2 };

    const filtered = base.filter((t) => {
      if (f.onlyMine && t.assigneeId !== state.userProfile.id) return false;
      if (f.status !== 'all' && t.status !== f.status) return false;
      if (f.priority !== 'all' && t.priority !== f.priority) return false;
      if (f.project !== 'all' && t.projectId !== f.project) return false;
      if (f.assignee !== 'all' && t.assigneeId !== f.assignee) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (f.sortBy === 'priority') {
        const diff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (diff !== 0) return diff;
        return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
      }
      if (f.sortBy === 'updated') {
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      }
      // dueDate default
      if ((a.status === 'Done') !== (b.status === 'Done')) return a.status === 'Done' ? 1 : -1;
      return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    });

    return filtered;
  }

  function hasActiveListFilters() {
    const f = state.listFilters;
    return f.status !== 'all' || f.priority !== 'all' || f.project !== 'all' || f.assignee !== 'all' || f.onlyMine || state.globalSearch.trim() !== '';
  }

  function renderListView() {
    const f = state.listFilters;
    const tasks = getFilteredListTasks();
    const totalTasks = getWorkspaceTasks().length;
    const projects = state.projects;

    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">${f.onlyMine ? 'My Tasks' : 'Task List'}</h1>
          <p class="view-subtitle">Filter, sort, and update work across projects in one structured table.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button class="filter-pill ${f.onlyMine ? 'is-active' : ''}" type="button" id="toggleOnlyMineBtn">Assigned to me</button>
          ${hasActiveListFilters() ? `<button class="btn btn-sm btn-ghost" type="button" id="clearListFiltersBtn">Clear filters</button>` : ''}
        </div>
      </div>

      <div class="table-toolbar">
        <div class="table-filters">
          <input
            type="search"
            id="listSearchInput"
            class="filter-input"
            placeholder="Search tasks..."
            value="${escapeHtml(state.globalSearch)}"
            aria-label="Search tasks in list"
          >

          <select class="filter-select" id="filterStatus" aria-label="Filter by status">
            <option value="all" ${f.status === 'all' ? 'selected' : ''}>Status: All</option>
            <option value="To Do" ${f.status === 'To Do' ? 'selected' : ''}>To Do</option>
            <option value="In Progress" ${f.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="In Review" ${f.status === 'In Review' ? 'selected' : ''}>In Review</option>
            <option value="Done" ${f.status === 'Done' ? 'selected' : ''}>Done</option>
          </select>

          <select class="filter-select" id="filterPriority" aria-label="Filter by priority">
            <option value="all" ${f.priority === 'all' ? 'selected' : ''}>Priority: All</option>
            <option value="High" ${f.priority === 'High' ? 'selected' : ''}>High</option>
            <option value="Medium" ${f.priority === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Low" ${f.priority === 'Low' ? 'selected' : ''}>Low</option>
          </select>

          <select class="filter-select" id="filterProject" aria-label="Filter by project">
            <option value="all" ${f.project === 'all' ? 'selected' : ''}>Project: All</option>
            ${projects.map((p) => `<option value="${escapeHtml(p.id)}" ${f.project === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
          </select>

          <select class="filter-select" id="filterAssignee" aria-label="Filter by assignee">
            <option value="all" ${f.assignee === 'all' ? 'selected' : ''}>Assignee: All</option>
            ${TEAM_MEMBERS.map((m) => `<option value="${escapeHtml(m.id)}" ${f.assignee === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
          </select>
        </div>

        <select class="filter-select" id="sortTasksBy" aria-label="Sort tasks">
          <option value="dueDate" ${f.sortBy === 'dueDate' ? 'selected' : ''}>Sort: Due date</option>
          <option value="priority" ${f.sortBy === 'priority' ? 'selected' : ''}>Sort: Priority</option>
          <option value="updated" ${f.sortBy === 'updated' ? 'selected' : ''}>Sort: Recently updated</option>
        </select>
      </div>

      <div class="card table-card">
        ${tasks.length ? `
          <div class="table-scroll">
            <table class="task-table">
              <thead>
                <tr>
                  <th>Task name</th>
                  <th>Project</th>
                  <th>Assignee</th>
                  <th>Due date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Comments</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${tasks.map((t) => {
                  const project = getProject(t.projectId);
                  const assignee = getMember(t.assigneeId);
                  const done = t.status === 'Done';
                  const overdue = isOverdue(t);
                  const commentTotal = (t.comments || []).filter((c) => !c.system).length;
                  return `
                    <tr>
                      <td>
                        <div class="task-name-cell">
                          <button class="task-check ${done ? 'is-checked' : ''}" type="button" data-toggle-task="${escapeHtml(t.id)}" aria-label="Mark ${escapeHtml(t.title)} complete" aria-pressed="${done}">
                            ${renderCheckSvg()}
                          </button>
                          <div>
                            <button class="task-title-btn ${done ? 'is-done' : ''}" type="button" data-open-inbox="${escapeHtml(t.id)}">${escapeHtml(t.title)}</button>
                            <span class="task-sub-meta">${escapeHtml(t.estimate || '1h')} estimate</span>
                          </div>
                        </div>
                      </td>
                      <td>${escapeHtml(project.name)}</td>
                      <td>
                        <span class="assignee-cell">
                          ${renderAvatar(assignee, 'avatar--xs')}
                          <span>${escapeHtml(assignee.name)}</span>
                        </span>
                      </td>
                      <td class="due-cell ${overdue ? 'is-overdue' : ''}">${escapeHtml(formatShortDate(t.dueDate))}${overdue ? ' · Overdue' : ''}</td>
                      <td><span class="badge ${priorityBadgeClass(t.priority)}">${escapeHtml(t.priority)}</span></td>
                      <td><span class="badge ${statusBadgeClass(t.status)}"><span class="badge-dot"></span>${escapeHtml(t.status)}</span></td>
                      <td>
                        <span class="comment-count">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                          ${commentTotal}
                        </span>
                      </td>
                      <td style="text-align:right;">
                        <div class="row-actions">
                          <button class="icon-btn icon-btn--sm" type="button" data-edit-task="${escapeHtml(t.id)}" aria-label="Edit ${escapeHtml(t.title)}" title="Edit task">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button class="icon-btn icon-btn--sm" type="button" data-more-task="${escapeHtml(t.id)}" aria-label="More actions for ${escapeHtml(t.title)}" title="More actions">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="table-footer">
            <span>Showing <strong>${tasks.length}</strong> of <strong>${totalTasks}</strong> tasks</span>
            <span>Click any task title to inspect details and comments</span>
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-state-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </div>
            <h3>No tasks match these filters</h3>
            <p>Try resetting one of your filters or create a new task right away.</p>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-secondary" type="button" id="emptyClearFiltersBtn">Reset filters</button>
              <button class="btn btn-primary" type="button" id="emptyAddTaskBtn">Add Task</button>
            </div>
          </div>
        `}
      </div>
    `;
  }

  /* ========================================================================
     View 4: Split-Pane Task Detail & Inbox
     ======================================================================== */

  function renderInboxView() {
    const q = state.inboxSearch.trim().toLowerCase();
    const baseTasks = getWorkspaceTasks();

    const listTasks = baseTasks.filter((t) => {
      if (state.inboxTab === 'unread' && !t.unread && t.status === 'Done') return false;
      if (state.inboxTab === 'mine' && t.assigneeId !== state.userProfile.id) return false;
      if (q) {
        const proj = getProject(t.projectId).name.toLowerCase();
        const comments = (t.comments || []).map((c) => c.text).join(' ').toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !proj.includes(q) && !comments.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    let selected = listTasks.find((t) => t.id === state.selectedInboxTaskId)
      || state.tasks.find((t) => t.id === state.selectedInboxTaskId)
      || listTasks[0]
      || null;

    if (selected && selected.unread) {
      selected.unread = false;
      saveState();
    }

    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Inbox &amp; Task Details</h1>
          <p class="view-subtitle">Review updates, checklists, attachments, and conversation threads side by side.</p>
        </div>
      </div>

      <div class="inbox-split">
        <!-- Left Pane -->
        <aside class="inbox-list-pane" aria-label="Task threads">
          <div class="inbox-list-header">
            <input
              type="search"
              id="inboxSearchInput"
              class="filter-input"
              style="width:100%;min-width:0;"
              placeholder="Search inbox threads..."
              value="${escapeHtml(state.inboxSearch)}"
              aria-label="Search inbox threads"
            >
            <div class="inbox-tabs" role="tablist">
              <button class="inbox-tab ${state.inboxTab === 'all' ? 'is-active' : ''}" type="button" data-inbox-tab="all">All</button>
              <button class="inbox-tab ${state.inboxTab === 'unread' ? 'is-active' : ''}" type="button" data-inbox-tab="unread">Active</button>
              <button class="inbox-tab ${state.inboxTab === 'mine' ? 'is-active' : ''}" type="button" data-inbox-tab="mine">Mine</button>
            </div>
          </div>

          <div class="inbox-items">
            ${listTasks.map((t) => {
              const proj = getProject(t.projectId);
              const lastComment = (t.comments || []).slice(-1)[0];
              const snippet = lastComment ? lastComment.text : (t.description || 'No updates yet');
              const isSelected = selected && selected.id === t.id;
              return `
                <button class="inbox-item-card ${isSelected ? 'is-selected' : ''}" type="button" data-select-inbox="${escapeHtml(t.id)}">
                  <div class="inbox-item-top">
                    <span>${escapeHtml(proj.name)}</span>
                    <span>${escapeHtml(formatRelativeTime(t.updatedAt))}</span>
                  </div>
                  <div class="inbox-item-title">
                    ${t.unread ? '<span class="unread-dot" aria-label="Unread"></span>' : ''}
                    <span>${escapeHtml(t.title)}</span>
                  </div>
                  <p class="inbox-item-snippet">${escapeHtml(snippet)}</p>
                  <div class="inbox-item-tags">
                    <span class="badge ${statusBadgeClass(t.status)}">${escapeHtml(t.status)}</span>
                    <span class="badge ${priorityBadgeClass(t.priority)}">${escapeHtml(t.priority)}</span>
                  </div>
                </button>
              `;
            }).join('') || `
              <div class="empty-state" style="padding:32px 14px;">
                <h3>No matching threads</h3>
                <p>Clear your filter or search query to inspect tasks.</p>
              </div>
            `}
          </div>
        </aside>

        <!-- Right Detail Pane -->
        <section class="inbox-detail-pane" aria-label="Selected task detail">
          ${selected ? renderInboxDetail(selected) : `
            <div class="empty-state" style="margin:auto;">
              <h3>Select a task to view details</h3>
              <p>Choose any thread on the left or add a new task to begin collaborating.</p>
            </div>
          `}
        </section>
      </div>
    `;
  }

  function renderInboxDetail(task) {
    const project = getProject(task.projectId);
    const assignee = getMember(task.assigneeId);
    const done = task.status === 'Done';
    const checklist = task.checklist || [];
    const attachments = task.attachments || [];
    const comments = task.comments || [];

    return `
      <div class="detail-header">
        <div>
          <div class="detail-project-label">${escapeHtml(project.name)} · ${escapeHtml(project.folder)}</div>
          <h2 class="detail-title">${escapeHtml(task.title)}</h2>
        </div>
        <div class="detail-actions">
          <select class="filter-select" id="detailStatusSelect" data-task-id="${escapeHtml(task.id)}" aria-label="Change task status">
            ${['To Do', 'In Progress', 'In Review', 'Done'].map((s) => `<option value="${s}" ${task.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <button class="btn btn-sm btn-secondary" type="button" data-edit-task="${escapeHtml(task.id)}">Edit</button>
          <button class="btn btn-sm ${done ? 'btn-secondary' : 'btn-primary'}" type="button" data-toggle-task="${escapeHtml(task.id)}">
            ${done ? 'Reopen' : 'Mark Complete'}
          </button>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-meta-grid">
          <div class="detail-meta-cell">
            <span class="detail-meta-label">Assignee</span>
            <span class="detail-meta-value" style="display:inline-flex;align-items:center;gap:6px;">
              ${renderAvatar(assignee, 'avatar--xs')}
              ${escapeHtml(assignee.name)}
            </span>
          </div>
          <div class="detail-meta-cell">
            <span class="detail-meta-label">Due Date</span>
            <span class="detail-meta-value">${escapeHtml(formatShortDate(task.dueDate))}</span>
          </div>
          <div class="detail-meta-cell">
            <span class="detail-meta-label">Priority</span>
            <span class="detail-meta-value"><span class="badge ${priorityBadgeClass(task.priority)}">${escapeHtml(task.priority)}</span></span>
          </div>
          <div class="detail-meta-cell">
            <span class="detail-meta-label">Estimate</span>
            <span class="detail-meta-value">${escapeHtml(task.estimate || '1h')} · Updated ${escapeHtml(formatRelativeTime(task.updatedAt))}</span>
          </div>
        </div>

        <div>
          <h3 class="detail-section-title">Description</h3>
          <p class="detail-description">${escapeHtml(task.description || 'No description provided yet.')}</p>
          ${task.notes ? `<div class="detail-notes-box"><strong>Working note:</strong> ${escapeHtml(task.notes)}</div>` : ''}
        </div>

        <div>
          <h3 class="detail-section-title">Checklist (${checklist.filter((c) => c.done).length}/${checklist.length})</h3>
          <div class="checklist-items">
            ${checklist.map((item) => `
              <div class="checklist-item ${item.done ? 'is-done' : ''}">
                <button class="task-check ${item.done ? 'is-checked' : ''}" type="button" data-toggle-check="${escapeHtml(task.id)}" data-check-id="${escapeHtml(item.id)}" aria-label="Toggle checklist item">
                  ${renderCheckSvg()}
                </button>
                <span>${escapeHtml(item.text)}</span>
              </div>
            `).join('')}
          </div>
          <form class="checklist-add-form" id="addChecklistForm" data-task-id="${escapeHtml(task.id)}">
            <input type="text" id="newChecklistInput" placeholder="Add a checklist step...">
            <button class="btn btn-sm btn-secondary" type="submit">Add</button>
          </form>
        </div>

        <div>
          <h3 class="detail-section-title">Attachments (${attachments.length})</h3>
          ${attachments.length ? `
            <div class="attachments-list">
              ${attachments.map((att) => `
                <button class="attachment-chip" type="button" data-preview-attachment="${escapeHtml(att.name)}">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                  <span>${escapeHtml(att.name)}</span>
                  <span class="attachment-size">${escapeHtml(att.size)}</span>
                </button>
              `).join('')}
            </div>
          ` : `<p style="margin:0;font-size:13px;color:var(--text-muted);">No files attached to this task.</p>`}
        </div>

        <div>
          <h3 class="detail-section-title">Activity &amp; Comments</h3>
          <div class="timeline">
            ${comments.map((c) => {
              const author = getMember(c.authorId);
              if (c.system) {
                return `
                  <div class="timeline-item timeline-item--system">
                    <span class="avatar avatar--xs avatar--stone" aria-hidden="true">·</span>
                    <div class="timeline-bubble">
                      <span class="timeline-text" style="color:var(--text-muted);font-size:12.5px;">${escapeHtml(author.name)} ${escapeHtml(c.text)} · ${escapeHtml(formatRelativeTime(c.timestamp))}</span>
                    </div>
                  </div>
                `;
              }
              return `
                <div class="timeline-item">
                  ${renderAvatar(author, 'avatar--sm')}
                  <div class="timeline-bubble">
                    <div class="timeline-head">
                      <span class="timeline-author">${escapeHtml(author.name)}</span>
                      <span class="timeline-time">${escapeHtml(formatRelativeTime(c.timestamp))}</span>
                    </div>
                    <p class="timeline-text">${escapeHtml(c.text)}</p>
                  </div>
                </div>
              `;
            }).join('') || `<p style="margin:0;font-size:13px;color:var(--text-muted);">No comments yet. Start the thread below.</p>`}
          </div>
        </div>
      </div>

      <form class="comment-composer" id="commentComposerForm" data-task-id="${escapeHtml(task.id)}">
        <textarea id="commentTextInput" rows="1" placeholder="Write a comment or update... (Ctrl/Cmd + Enter to send)" aria-label="Write a comment"></textarea>
        <button class="btn btn-primary" type="submit">Send</button>
      </form>
    `;
  }

  /* ========================================================================
     View 5: Kanban Board (Sprint Board & Card UI)
     ======================================================================== */

  function getFilteredBoardTasks() {
    const bf = state.boardFilters;
    return getWorkspaceTasks().filter((t) => {
      if (bf.project !== 'all' && t.projectId !== bf.project) return false;
      if (bf.priority !== 'all' && t.priority !== bf.priority) return false;
      if (bf.assignee !== 'all' && t.assigneeId !== bf.assignee) return false;
      return true;
    });
  }

  function renderCardPreviewSvg(type) {
    if (type === 'illustration') {
      return `
        <div class="card-preview-box">
          <svg viewBox="0 0 260 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="260" height="128" fill="#F9F9F8"/>
            <path d="M24 94 C54 44, 108 30, 168 46 C206 56, 224 78, 236 102" fill="none" stroke="#E8E8E5" stroke-width="18" stroke-linecap="round"/>
            <path d="M56 36 L88 26 L75 50 L68 41 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M40 52 C52 54, 62 49, 68 42" fill="none" stroke="#9A9A94" stroke-width="1.4" stroke-dasharray="3 3"/>
            <circle cx="136" cy="54" r="14" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
            <path d="M126 49 C128 38, 144 37, 148 48 C151 56, 152 68, 146 70" fill="#111111"/>
            <path d="M108 112 C110 86, 122 74, 138 74 C156 74, 166 88, 168 112" fill="#FFFFFF" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M150 96 C150 90, 159 88, 162 94 C165 88, 174 90, 174 96 C174 103, 162 110, 162 110 C162 110, 150 103, 150 96 Z" fill="#E3E3DF" stroke="#111111" stroke-width="1.4"/>
            <circle cx="192" cy="40" r="12" fill="#FFFFFF" stroke="#111111" stroke-width="1.5"/>
            <path d="M188 39 C189 35, 194 35, 195 39 C197 35, 201 36, 201 39 C201 44, 195 47, 195 47 C195 47, 188 44, 188 39 Z" fill="#111111"/>
            <circle cx="96" cy="76" r="2.5" fill="#4A4A46"/>
            <circle cx="182" cy="78" r="2.5" fill="#8E8E88"/>
          </svg>
        </div>
      `;
    }
    if (type === 'mobile-ui') {
      return `
        <div class="card-preview-box">
          <svg viewBox="0 0 260 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect width="260" height="128" fill="#F2F2F0"/>
            <g transform="rotate(-12 130 64)">
              <rect x="26" y="16" width="66" height="98" rx="8" fill="#FFFFFF" stroke="#DFDFDB" stroke-width="1.2"/>
              <rect x="34" y="26" width="32" height="5" rx="2.5" fill="#3A3A38"/>
              <rect x="34" y="38" width="50" height="22" rx="4" fill="#EFEFED"/>
              <rect x="34" y="66" width="50" height="6" rx="3" fill="#E5E5E2"/>
              <rect x="34" y="77" width="38" height="6" rx="3" fill="#EFEFED"/>
              <rect x="102" y="8" width="68" height="106" rx="8" fill="#FFFFFF" stroke="#D7D7D2" stroke-width="1.2"/>
              <rect x="110" y="18" width="52" height="26" rx="5" fill="#F2F2F0"/>
              <rect x="115" y="25" width="22" height="4" rx="2" fill="#111111"/>
              <rect x="110" y="52" width="10" height="26" rx="2" fill="#D5D5D0"/>
              <rect x="124" y="46" width="10" height="32" rx="2" fill="#6F6F6A"/>
              <rect x="138" y="58" width="10" height="20" rx="2" fill="#BDBDB7"/>
              <rect x="152" y="42" width="10" height="36" rx="2" fill="#111111"/>
              <rect x="110" y="86" width="52" height="16" rx="4" fill="#F6F6F4"/>
              <rect x="180" y="18" width="66" height="96" rx="8" fill="#FFFFFF" stroke="#DFDFDB" stroke-width="1.2"/>
              <circle cx="198" cy="36" r="9" fill="#E9E9E6"/>
              <rect x="212" y="32" width="24" height="5" rx="2.5" fill="#2A2A28"/>
              <rect x="188" y="54" width="48" height="22" rx="4" fill="#EFEFED"/>
              <rect x="188" y="82" width="48" height="18" rx="4" fill="#F6F6F4"/>
            </g>
          </svg>
        </div>
      `;
    }
    if (type === 'dashboard-ui') {
      return `
        <div class="card-preview-box" style="background:#E8E8E5;padding:10px 10px 0;">
          <svg viewBox="0 0 240 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="0" y="0" width="240" height="106" rx="8" fill="#FFFFFF"/>
            <rect x="0" y="0" width="50" height="106" rx="8" fill="#F7F7F5"/>
            <rect x="10" y="14" width="28" height="5" rx="2.5" fill="#111111"/>
            <rect x="10" y="28" width="24" height="4" rx="2" fill="#DCDCD7"/>
            <rect x="10" y="38" width="28" height="4" rx="2" fill="#DCDCD7"/>
            <rect x="10" y="48" width="20" height="4" rx="2" fill="#DCDCD7"/>
            <rect x="60" y="12" width="112" height="44" rx="6" fill="#FAFAFA" stroke="#EBEBE8" stroke-width="1"/>
            <rect x="70" y="34" width="9" height="14" rx="2" fill="#CFCFCA"/>
            <rect x="84" y="26" width="9" height="22" rx="2" fill="#6E6E6A"/>
            <rect x="98" y="30" width="9" height="18" rx="2" fill="#9A9A94"/>
            <rect x="112" y="21" width="9" height="27" rx="2" fill="#111111"/>
            <rect x="126" y="29" width="9" height="19" rx="2" fill="#CFCFCA"/>
            <rect x="140" y="24" width="9" height="24" rx="2" fill="#4A4A47"/>
            <rect x="180" y="12" width="50" height="44" rx="6" fill="#FAFAFA" stroke="#EBEBE8" stroke-width="1"/>
            <circle cx="205" cy="34" r="13" fill="none" stroke="#E5E5E2" stroke-width="5"/>
            <circle cx="205" cy="34" r="13" fill="none" stroke="#111111" stroke-width="5" stroke-dasharray="48 40"/>
            <rect x="60" y="64" width="52" height="30" rx="6" fill="#F2F2F0"/>
            <rect x="120" y="64" width="52" height="30" rx="6" fill="#EAEAE7"/>
            <rect x="180" y="64" width="50" height="30" rx="6" fill="#F5F5F3"/>
          </svg>
        </div>
      `;
    }
    return '';
  }

  function getCategoryToneClass(project) {
    switch (project.tone) {
      case 'sage': return 'card-cat--sage';
      case 'blue': return 'card-cat--blue';
      case 'sand': return 'card-cat--sand';
      default: return 'card-cat--iris';
    }
  }

  function getCardWeightBadge(task) {
    const estMatch = String(task.estimate || '').match(/\d+/);
    const num = estMatch ? estMatch[0] : (task.priority === 'High' ? '3' : task.priority === 'Medium' ? '2' : '1');
    const cls = task.priority === 'High'
      ? 'card-points--high'
      : task.priority === 'Medium'
        ? 'card-points--medium'
        : 'card-points--low';
    return `<span class="card-points-circle ${cls}" title="Estimate: ${escapeHtml(task.estimate || '1h')}">${escapeHtml(num)}</span>`;
  }

  function renderBoardView() {
    const bf = state.boardFilters;
    const tasks = getFilteredBoardTasks();
    const members = getTeamMembers();
    const columns = [
      { key: 'To Do', label: 'To Do', titleClass: 'board-col-title--todo' },
      { key: 'In Progress', label: 'In Progress', titleClass: 'board-col-title--progress' },
      { key: 'In Review', label: 'In Review', titleClass: 'board-col-title--review' },
      { key: 'Done', label: 'Done', titleClass: 'board-col-title--done' }
    ];

    const hasBoardFilter = bf.project !== 'all' || bf.priority !== 'all' || bf.assignee !== 'all';
    const sprintTitle = state.workspaceFilter === 'all' ? 'Weekly Sprint · Active Board' : `${state.workspaceFilter} Sprint`;
    const createdLabel = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

    return `
      <section class="sprint-banner" aria-label="Sprint summary header">
        <div class="sprint-banner-left">
          <h1 class="sprint-title">${escapeHtml(sprintTitle)}</h1>
          <div class="sprint-people-row">
            ${renderAvatarStack(members.map((m) => m.id))}
            <button class="invite-pill-btn" type="button" id="invitePeopleBtn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              <span>Invite People</span>
            </button>
          </div>
        </div>

        <div class="sprint-banner-right">
          <div class="sprint-date-meta">
            <span>Active cycle</span>
            <strong>${escapeHtml(createdLabel)}</strong>
          </div>
          <div class="sprint-tools-row">
            <button class="icon-btn icon-btn--sm" type="button" id="boardFocusSearchBtn" aria-label="Search tasks" title="Search tasks (/)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </button>
            <button class="icon-btn icon-btn--sm ${state.boardFiltersVisible || hasBoardFilter ? 'is-active' : ''}" type="button" id="boardFilterToggleBtn" aria-label="Toggle board filters" title="Filter board" style="${state.boardFiltersVisible || hasBoardFilter ? 'background:#EAEAE7;color:#111111;' : ''}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            </button>
            <div class="board-view-toggle" role="group" aria-label="Board or List layout">
              <button class="board-toggle-btn is-active" type="button" aria-label="Board view" aria-pressed="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="11" rx="1.5"/></svg>
              </button>
              <button class="board-toggle-btn" type="button" id="boardSwitchToListBtn" aria-label="Switch to List view" aria-pressed="false" title="Switch to List view">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      ${(state.boardFiltersVisible || hasBoardFilter) ? `
        <div class="board-filter-bar">
          <select class="filter-select" id="boardProjectFilter" aria-label="Filter board by project">
            <option value="all" ${bf.project === 'all' ? 'selected' : ''}>Project: All</option>
            ${state.projects.map((p) => `<option value="${escapeHtml(p.id)}" ${bf.project === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
          </select>
          <select class="filter-select" id="boardPriorityFilter" aria-label="Filter board by priority">
            <option value="all" ${bf.priority === 'all' ? 'selected' : ''}>Priority: All</option>
            <option value="High" ${bf.priority === 'High' ? 'selected' : ''}>High</option>
            <option value="Medium" ${bf.priority === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Low" ${bf.priority === 'Low' ? 'selected' : ''}>Low</option>
          </select>
          <select class="filter-select" id="boardAssigneeFilter" aria-label="Filter board by assignee">
            <option value="all" ${bf.assignee === 'all' ? 'selected' : ''}>Assignee: All</option>
            ${members.map((m) => `<option value="${escapeHtml(m.id)}" ${bf.assignee === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
          </select>
          ${hasBoardFilter ? `<button class="btn btn-sm btn-ghost" type="button" id="clearBoardFiltersBtn">Reset</button>` : ''}
        </div>
      ` : ''}

      <div class="board-grid">
        ${columns.map((col, idx) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return `
            <section class="board-column" data-board-column="${col.key}" aria-label="${col.label} column">
              <div class="board-col-header">
                <span class="board-col-title-wrap ${col.titleClass}">
                  <span>${col.label}</span>
                  <span class="board-col-count">${colTasks.length}</span>
                </span>
                <button class="icon-btn icon-btn--sm" type="button" data-add-task-status="${col.key}" aria-label="Add task to ${col.label}" title="Add task to ${col.label}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>
                </button>
              </div>

              <div class="board-cards">
                ${colTasks.map((t) => {
                  const proj = getProject(t.projectId);
                  const assignee = getMember(t.assigneeId);
                  const overdue = isOverdue(t);
                  const fileCount = (t.attachments || []).length;
                  const commentCount = (t.comments || []).filter((c) => !c.system).length;
                  const collaborators = [assignee.id];
                  (t.comments || []).forEach((c) => {
                    if (!c.system && !collaborators.includes(c.authorId)) collaborators.push(c.authorId);
                  });

                  return `
                    <article class="board-card" draggable="true" data-task-id="${escapeHtml(t.id)}">
                      <div class="board-card-top">
                        <span class="card-category-pill ${getCategoryToneClass(proj)}">${escapeHtml(proj.name)}</span>
                        <div class="board-card-actions">
                          <button class="icon-btn icon-btn--sm" type="button" data-edit-task="${escapeHtml(t.id)}" aria-label="Edit ${escapeHtml(t.title)}" title="Edit task">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                        </div>
                      </div>

                      <h3 class="board-card-title" data-open-inbox="${escapeHtml(t.id)}">${escapeHtml(t.title)}</h3>

                      ${t.preview ? renderCardPreviewSvg(t.preview) : ''}

                      <div class="card-meta-row">
                        <span class="card-meta-item">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                          <span>${fileCount} ${fileCount === 1 ? 'file' : 'files'}</span>
                        </span>
                        <span class="card-meta-item">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                          <span>${commentCount} comment${commentCount === 1 ? '' : 's'}</span>
                        </span>
                        <span class="card-meta-item ${overdue ? 'is-overdue' : ''}" style="margin-left:auto;">
                          ${escapeHtml(formatShortDate(t.dueDate))}
                        </span>
                      </div>

                      <div class="board-card-foot">
                        <div class="card-foot-left">
                          ${renderAvatarStack(collaborators.slice(0, 3))}
                        </div>
                        ${getCardWeightBadge(t)}
                      </div>
                    </article>
                  `;
                }).join('') || `
                  <div class="card empty-state" style="padding:26px 12px;">
                    <p style="margin:0;font-size:12.5px;">No tasks in ${col.label}.</p>
                  </div>
                `}
              </div>

              ${idx === 0 ? `
                <button class="board-add-pill-btn" type="button" data-add-task-status="${col.key}">
                  <span class="board-add-pill-icon" aria-hidden="true">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                  </span>
                  <span>Add New Task</span>
                </button>
              ` : `
                <button class="board-add-col-btn" type="button" data-add-task-status="${col.key}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                  <span>Add task</span>
                </button>
              `}
            </section>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ========================================================================
     View 6: Calendar View
     ======================================================================== */

  function renderCalendarView() {
    const [year, monthNum] = state.calendarMonth.split('-').map(Number);
    const monthIndex = monthNum - 1;
    const monthTitle = new Date(year, monthIndex, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const firstDow = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const prevMonthDays = new Date(year, monthIndex, 0).getDate();
    const today = todayISO();

    const tasks = getWorkspaceTasks();
    const tasksByDate = new Map();
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      if (!tasksByDate.has(t.dueDate)) tasksByDate.set(t.dueDate, []);
      tasksByDate.get(t.dueDate).push(t);
    });

    const cells = [];
    for (let i = firstDow - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const dt = new Date(year, monthIndex - 1, d);
      cells.push({ day: d, iso: toISODate(dt), outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: `${year}-${pad2(monthNum)}-${pad2(d)}`, outside: false });
    }
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const dt = new Date(year, monthIndex + 1, nextDay++);
      cells.push({ day: dt.getDate(), iso: toISODate(dt), outside: true });
    }

    const selectedTasks = tasksByDate.get(state.selectedCalendarDate) || [];

    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Schedule &amp; Deadlines</h1>
          <p class="view-subtitle">Select any date to inspect due tasks or schedule new work.</p>
        </div>
      </div>

      <div class="calendar-layout">
        <div class="card calendar-card">
          <div class="calendar-header">
            <h2 class="calendar-month-title">${escapeHtml(monthTitle)}</h2>
            <div class="calendar-nav">
              <button class="btn btn-sm btn-secondary" type="button" id="calPrevBtn" aria-label="Previous month">&larr;</button>
              <button class="btn btn-sm btn-secondary" type="button" id="calTodayBtn">Today</button>
              <button class="btn btn-sm btn-secondary" type="button" id="calNextBtn" aria-label="Next month">&rarr;</button>
            </div>
          </div>

          <div class="calendar-weekdays">
            ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="calendar-weekday">${d}</div>`).join('')}
          </div>

          <div class="calendar-grid">
            ${cells.map((c) => {
              const dayTasks = tasksByDate.get(c.iso) || [];
              const isToday = c.iso === today;
              const isSelected = c.iso === state.selectedCalendarDate;
              return `
                <div class="calendar-cell ${c.outside ? 'is-outside' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}" data-select-date="${c.iso}" tabindex="0" role="button" aria-label="${c.iso}, ${dayTasks.length} tasks">
                  <div class="calendar-date-row">
                    <span class="calendar-date-num">${c.day}</span>
                  </div>
                  ${dayTasks.slice(0, 2).map((t) => {
                    const chipTone = t.status === 'Done'
                      ? 'calendar-chip--sage'
                      : t.priority === 'High'
                        ? 'calendar-chip--clay'
                        : t.status === 'In Progress'
                          ? 'calendar-chip--blue'
                          : 'calendar-chip--sand';
                    return `<div class="calendar-chip ${chipTone}" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>`;
                  }).join('')}
                  ${dayTasks.length > 2 ? `<div class="calendar-more">+${dayTasks.length - 2} more</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <aside class="card agenda-card" aria-label="Selected day agenda">
          <h3 class="agenda-date-label">${escapeHtml(formatLongDate(state.selectedCalendarDate))}</h3>
          <p class="agenda-sub">${selectedTasks.length} ${selectedTasks.length === 1 ? 'task due' : 'tasks due'}</p>

          <div class="agenda-list">
            ${selectedTasks.map((t) => {
              const done = t.status === 'Done';
              const proj = getProject(t.projectId);
              return `
                <div class="agenda-item">
                  <button class="task-check ${done ? 'is-checked' : ''}" type="button" data-toggle-task="${escapeHtml(t.id)}" aria-label="Toggle ${escapeHtml(t.title)}">
                    ${renderCheckSvg()}
                  </button>
                  <div class="agenda-item-body">
                    <div class="agenda-item-title ${done ? 'is-done' : ''}" data-open-inbox="${escapeHtml(t.id)}">${escapeHtml(t.title)}</div>
                    <div class="agenda-item-meta">${escapeHtml(proj.name)} · ${escapeHtml(t.priority)} · ${escapeHtml(t.estimate || '1h')}</div>
                  </div>
                </div>
              `;
            }).join('') || `
              <div class="empty-state" style="padding:20px 10px;">
                <p style="margin:0;">No tasks scheduled for this date.</p>
              </div>
            `}
          </div>

          <button class="btn btn-primary" style="width:100%;" type="button" data-add-task-date="${escapeHtml(state.selectedCalendarDate)}">
            + Add Task on ${escapeHtml(formatShortDate(state.selectedCalendarDate))}
          </button>
        </aside>
      </div>
    `;
  }

  /* ========================================================================
     Bonus Sidebar Views: Reports & Settings (ensuring zero dead sidebar items)
     ======================================================================== */

  function renderReportsView() {
    const tasks = getWorkspaceTasks();
    const projects = getVisibleProjects();
    const statuses = ['To Do', 'In Progress', 'In Review', 'Done'];

    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Workspace Reports</h1>
          <p class="view-subtitle">Live distribution of progress across projects, workflow stages, and team capacity.</p>
        </div>
      </div>

      <div class="reports-grid">
        <section class="card panel-card">
          <div class="section-header"><h2 class="section-title">Project Completion</h2></div>
          ${projects.map((p) => {
            const s = getProjectStats(p.id);
            return `
              <div class="bar-row">
                <div class="bar-label-row">
                  <span>${escapeHtml(p.name)}</span>
                  <span style="color:var(--text-muted);font-variant-numeric:tabular-nums;">${s.done}/${s.total} (${s.pct}%)</span>
                </div>
                <div class="progress-track" style="margin-bottom:0;">
                  <div class="progress-fill ${p.tone === 'sage' ? '' : `progress-fill--${p.tone}`}" style="width:${s.pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <section class="card panel-card">
          <div class="section-header"><h2 class="section-title">Tasks by Stage</h2></div>
          ${statuses.map((st) => {
            const count = tasks.filter((t) => t.status === st).length;
            const pct = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
            const tone = st === 'Done' ? '' : st === 'In Progress' ? 'progress-fill--blue' : st === 'In Review' ? 'progress-fill--sand' : 'progress-fill--stone';
            return `
              <div class="bar-row">
                <div class="bar-label-row">
                  <span>${st}</span>
                  <span style="color:var(--text-muted);font-variant-numeric:tabular-nums;">${count} tasks (${pct}%)</span>
                </div>
                <div class="progress-track" style="margin-bottom:0;">
                  <div class="progress-fill ${tone}" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <section class="card panel-card">
          <div class="section-header"><h2 class="section-title">Team Workload (Open Tasks)</h2></div>
          ${TEAM_MEMBERS.map((m) => {
            const open = tasks.filter((t) => t.assigneeId === m.id && t.status !== 'Done').length;
            const pct = Math.min(100, open * 20);
            return `
              <div class="bar-row">
                <div class="bar-label-row">
                  <span style="display:inline-flex;align-items:center;gap:8px;">${renderAvatar(m, 'avatar--xs')} ${escapeHtml(m.name)}</span>
                  <span style="color:var(--text-muted);font-variant-numeric:tabular-nums;">${open} open</span>
                </div>
                <div class="progress-track" style="margin-bottom:0;">
                  <div class="progress-fill progress-fill--blue" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </section>
      </div>
    `;
  }

  function renderSettingsView() {
    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Workspace Settings</h1>
          <p class="view-subtitle">Configure your profile, default landing view, and local demo storage.</p>
        </div>
      </div>

      <div class="settings-grid">
        <form class="card panel-card modal-form" id="settingsForm" style="padding:18px;">
          <h2 class="section-title" style="margin-bottom:4px;">Profile &amp; Preferences</h2>
          <div class="form-group">
            <label for="settingsNameInput">Display name</label>
            <input type="text" id="settingsNameInput" value="${escapeHtml(state.userProfile.name)}" required>
          </div>
          <div class="form-group">
            <label for="settingsRoleInput">Role title</label>
            <input type="text" id="settingsRoleInput" value="${escapeHtml(state.userProfile.role)}">
          </div>
          <div class="form-group">
            <label for="settingsDefaultView">Default landing view</label>
            <select id="settingsDefaultView">
              ${['overview', 'projects', 'list', 'board', 'calendar'].map((v) => `
                <option value="${v}" ${state.userProfile.defaultView === v ? 'selected' : ''}>${v[0].toUpperCase() + v.slice(1)}</option>
              `).join('')}
            </select>
          </div>
          <div>
            <button class="btn btn-primary" type="submit">Save Settings</button>
          </div>
        </form>

        <section class="card panel-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <h2 class="section-title" style="margin-bottom:8px;">Demo Data &amp; Storage</h2>
            <p style="margin:0;font-size:13px;color:var(--text-secondary);line-height:1.55;">
              Trail persists all tasks, projects, checklist progress, and comments locally in your browser via <code>localStorage</code>. Resetting restores the original studio sample dataset.
            </p>
          </div>
          <div>
            <button class="btn btn-danger-subtle" type="button" id="settingsResetDemoBtn">Reset Demo Data</button>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     Master Render Loop
     ======================================================================== */

  function render() {
    // Preserve focus if typing inside dynamic search inputs
    const activeId = document.activeElement ? document.activeElement.id : null;
    const selStart = activeId && typeof document.activeElement.selectionStart === 'number'
      ? document.activeElement.selectionStart
      : null;

    let html = '';
    switch (state.activeView) {
      case 'projects': html = renderProjectsGallery(); break;
      case 'list': html = renderListView(); break;
      case 'board': html = renderBoardView(); break;
      case 'calendar': html = renderCalendarView(); break;
      case 'reports': html = renderReportsView(); break;
      case 'settings': html = renderSettingsView(); break;
      case 'overview':
      default:
        html = renderOverview();
        break;
    }

    syncChrome();
    mainContent.innerHTML = html;

    if (taskDetailModalBackdrop && !taskDetailModalBackdrop.hidden && activeDetailTaskId) {
      renderTaskDetailModal(activeDetailTaskId);
    }

    if (activeId === 'listSearchInput') {
      const el = document.getElementById(activeId);
      if (el) {
        el.focus();
        if (selStart !== null) {
          el.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  /* ========================================================================
     State Mutations
     ======================================================================== */

  function setView(viewName) {
    state.activeView = viewName;
    saveState();
    appShell.classList.remove('is-sidebar-open');
    render();
  }

  function toggleTaskComplete(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const becomingDone = task.status !== 'Done';
    task.status = becomingDone ? 'Done' : 'To Do';
    task.updatedAt = Date.now();
    task.comments = task.comments || [];
    task.comments.push({
      id: makeId('cm'),
      authorId: state.userProfile.id,
      text: becomingDone ? 'marked this task as Done' : 'reopened this task',
      timestamp: Date.now(),
      system: true
    });
    saveState();
    render();
    showToast(becomingDone ? `Completed "${task.title}"` : `Reopened "${task.title}"`);
  }

  function updateTaskStatus(taskId, newStatus) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;
    task.status = newStatus;
    task.updatedAt = Date.now();
    task.comments = task.comments || [];
    task.comments.push({
      id: makeId('cm'),
      authorId: state.userProfile.id,
      text: `moved status to ${newStatus}`,
      timestamp: Date.now(),
      system: true
    });
    saveState();
    render();
    showToast(`Moved "${task.title}" to ${newStatus}`);
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;
    const [removed] = state.tasks.splice(idx, 1);
    if (state.selectedInboxTaskId === taskId) {
      state.selectedInboxTaskId = state.tasks[0] ? state.tasks[0].id : null;
    }
    saveState();
    render();
    showToast(`Deleted "${removed.title}"`);
  }

  function duplicateTask(taskId) {
    const source = state.tasks.find((t) => t.id === taskId);
    if (!source) return;
    const copy = {
      ...JSON.parse(JSON.stringify(source)),
      id: makeId('t'),
      title: `${source.title} (Copy)`,
      updatedAt: Date.now(),
      unread: false
    };
    state.tasks.unshift(copy);
    saveState();
    render();
    showToast(`Duplicated "${source.title}"`);
  }

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    state = createSeedState();
    saveState();
    render();
    showToast('Demo workspace restored');
  }

  /* ========================================================================
     Modals (Task, Project, Help)
     ======================================================================== */

  function populateTaskModalSelects() {
    const projSel = document.getElementById('taskProjectInput');
    projSel.innerHTML = state.projects.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join('');

    const assigneeSel = document.getElementById('taskAssigneeInput');
    assigneeSel.innerHTML = getTeamMembers().map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)}</option>`).join('');
  }

  function openTaskModal(options = {}) {
    lastFocusedBeforeModal = document.activeElement;
    populateTaskModalSelects();

    const editingTask = options.taskId ? state.tasks.find((t) => t.id === options.taskId) : null;
    document.getElementById('taskModalTitle').textContent = editingTask ? 'Edit Task' : 'New Task';
    document.getElementById('taskModalSubtitle').textContent = editingTask
      ? 'Update details, ownership, or schedule.'
      : 'Capture work with clear ownership and timing.';

    document.getElementById('taskIdInput').value = editingTask ? editingTask.id : '';
    document.getElementById('taskTitleInput').value = editingTask ? editingTask.title : '';
    document.getElementById('taskProjectInput').value = editingTask
      ? editingTask.projectId
      : (options.projectId || (state.projects[0] ? state.projects[0].id : ''));
    document.getElementById('taskAssigneeInput').value = editingTask ? editingTask.assigneeId : state.userProfile.id;
    document.getElementById('taskStatusInput').value = editingTask ? editingTask.status : (options.status || 'To Do');
    document.getElementById('taskPriorityInput').value = editingTask ? editingTask.priority : 'Medium';
    document.getElementById('taskDueInput').value = editingTask ? (editingTask.dueDate || '') : (options.dueDate || todayISO());
    document.getElementById('taskEstimateInput').value = editingTask ? (editingTask.estimate || '') : '2h';
    document.getElementById('taskDescInput').value = editingTask ? (editingTask.description || '') : '';
    document.getElementById('taskNotesInput').value = editingTask ? (editingTask.notes || '') : '';
    document.getElementById('taskPreviewInput').value = editingTask ? (editingTask.preview || '') : '';

    document.getElementById('deleteTaskBtn').hidden = !editingTask;
    taskModalBackdrop.hidden = false;
    setTimeout(() => document.getElementById('taskTitleInput').focus(), 20);
  }

  function closeTaskModal() {
    taskModalBackdrop.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function openProjectModal(projectId = null) {
    lastFocusedBeforeModal = document.activeElement;
    const editing = projectId ? state.projects.find((p) => p.id === projectId) : null;
    document.getElementById('projectModalTitle').textContent = editing ? 'Edit Project' : 'New Project';
    document.getElementById('projectIdInput').value = editing ? editing.id : '';
    document.getElementById('projectNameInput').value = editing ? editing.name : '';
    document.getElementById('projectFolderInput').value = editing ? editing.folder : 'Brand & Web';
    document.getElementById('projectToneInput').value = editing ? editing.tone : 'sage';
    document.getElementById('projectStatusInput').value = editing ? editing.status : 'Active';
    document.getElementById('projectDueInput').value = editing ? (editing.dueDate || '') : offsetISODate(14);
    document.getElementById('projectDescInput').value = editing ? (editing.description || '') : '';

    const selectedAssignees = new Set(editing ? editing.assignees : [state.userProfile.id]);
    document.getElementById('projectAssigneesGroup').innerHTML = TEAM_MEMBERS.map((m) => `
      <label class="checkbox-pill">
        <input type="checkbox" name="projAssignee" value="${escapeHtml(m.id)}" ${selectedAssignees.has(m.id) ? 'checked' : ''}>
        <span>${escapeHtml(m.name)}</span>
      </label>
    `).join('');

    projectModalBackdrop.hidden = false;
    setTimeout(() => document.getElementById('projectNameInput').focus(), 20);
  }

  function closeProjectModal() {
    projectModalBackdrop.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function openHelpModal() {
    lastFocusedBeforeModal = document.activeElement;
    helpModalBackdrop.hidden = false;
    document.getElementById('helpModalClose').focus();
  }

  function closeHelpModal() {
    helpModalBackdrop.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function openInviteModal() {
    lastFocusedBeforeModal = document.activeElement;
    document.getElementById('inviteNameInput').value = '';
    document.getElementById('inviteRoleInput').value = '';
    inviteModalBackdrop.hidden = false;
    setTimeout(() => document.getElementById('inviteNameInput').focus(), 20);
  }

  function closeInviteModal() {
    inviteModalBackdrop.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function openTaskDetailModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    lastFocusedBeforeModal = document.activeElement;
    activeDetailTaskId = task.id;
    state.selectedInboxTaskId = task.id;
    if (task.unread) {
      task.unread = false;
      saveState();
      syncChrome();
    }
    renderTaskDetailModal(task.id);
    taskDetailModalBackdrop.hidden = false;
  }

  function closeTaskDetailModal() {
    taskDetailModalBackdrop.hidden = true;
    activeDetailTaskId = null;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  function renderTaskDetailModal(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) {
      closeTaskDetailModal();
      return;
    }
    const project = getProject(task.projectId);
    const members = getTeamMembers();
    const done = task.status === 'Done';
    const checklist = task.checklist || [];
    const attachments = task.attachments || [];
    const comments = task.comments || [];
    const keyNum = String(task.id).replace(/[^0-9]/g, '').slice(-3) || '101';

    taskDetailModalBody.innerHTML = `
      <div class="issue-topbar">
        <div class="issue-breadcrumb">
          <span class="issue-key-pill">TR-${escapeHtml(keyNum)}</span>
          <span>${escapeHtml(project.name)}</span>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(project.folder)}</span>
        </div>
        <div class="issue-topbar-actions">
          <button class="btn btn-xs ${done ? 'btn-secondary' : 'btn-primary'}" type="button" data-issue-toggle="${escapeHtml(task.id)}">
            ${done ? 'Reopen' : 'Mark Complete'}
          </button>
          <button class="btn btn-xs btn-secondary" type="button" data-issue-edit="${escapeHtml(task.id)}">Edit</button>
          <button class="btn btn-xs btn-danger-subtle" type="button" data-issue-delete="${escapeHtml(task.id)}">Delete</button>
          <button class="icon-btn icon-btn--sm" id="taskDetailModalClose" type="button" aria-label="Close task detail">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <div class="issue-columns">
        <div class="issue-main">
          <h2 class="issue-title" id="taskDetailModalTitle">${escapeHtml(task.title)}</h2>

          <div>
            <h3 class="detail-section-title">Description</h3>
            <p class="detail-description">${escapeHtml(task.description || 'No description added yet.')}</p>
            ${task.notes ? `<div class="detail-notes-box"><strong>Working note:</strong> ${escapeHtml(task.notes)}</div>` : ''}
          </div>

          <div>
            <h3 class="detail-section-title">Subtasks / Checklist (${checklist.filter((c) => c.done).length}/${checklist.length})</h3>
            <div class="checklist-items">
              ${checklist.map((item) => `
                <div class="checklist-item ${item.done ? 'is-done' : ''}">
                  <button class="task-check ${item.done ? 'is-checked' : ''}" type="button" data-issue-check="${escapeHtml(task.id)}" data-check-id="${escapeHtml(item.id)}" aria-label="Toggle checklist item">
                    ${renderCheckSvg()}
                  </button>
                  <span>${escapeHtml(item.text)}</span>
                </div>
              `).join('')}
            </div>
            <form class="checklist-add-form" id="issueChecklistForm" data-task-id="${escapeHtml(task.id)}">
              <input type="text" id="issueChecklistInput" placeholder="Add a subtask or checklist step...">
              <button class="btn btn-sm btn-secondary" type="submit">Add</button>
            </form>
          </div>

          ${attachments.length ? `
            <div>
              <h3 class="detail-section-title">Attachments (${attachments.length})</h3>
              <div class="attachments-list">
                ${attachments.map((att) => `
                  <button class="attachment-chip" type="button" data-preview-attachment="${escapeHtml(att.name)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                    <span>${escapeHtml(att.name)}</span>
                    <span class="attachment-size">${escapeHtml(att.size)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div>
            <h3 class="detail-section-title">Activity &amp; Comments</h3>
            <form class="issue-comment-box" id="issueCommentForm" data-task-id="${escapeHtml(task.id)}">
              <textarea id="issueCommentInput" placeholder="Add a comment... (Ctrl/Cmd + Enter to post)" aria-label="Add a comment"></textarea>
              <div class="issue-comment-actions">
                <button class="btn btn-sm btn-primary" type="submit">Post Comment</button>
              </div>
            </form>

            <div class="timeline">
              ${[...comments].reverse().map((c) => {
                const author = getMember(c.authorId);
                if (c.system) {
                  return `
                    <div class="timeline-item timeline-item--system">
                      <span class="avatar avatar--xs avatar--stone" aria-hidden="true">·</span>
                      <div class="timeline-bubble">
                        <span class="timeline-text" style="color:var(--text-muted);font-size:12px;">${escapeHtml(author.name)} ${escapeHtml(c.text)} · ${escapeHtml(formatRelativeTime(c.timestamp))}</span>
                      </div>
                    </div>
                  `;
                }
                return `
                  <div class="timeline-item">
                    ${renderAvatar(author, 'avatar--sm')}
                    <div class="timeline-bubble">
                      <div class="timeline-head">
                        <span class="timeline-author">${escapeHtml(author.name)}</span>
                        <span class="timeline-time">${escapeHtml(formatRelativeTime(c.timestamp))}</span>
                      </div>
                      <p class="timeline-text">${escapeHtml(c.text)}</p>
                    </div>
                  </div>
                `;
              }).join('') || `<p style="margin:0;font-size:12.5px;color:var(--text-muted);">No comments yet.</p>`}
            </div>
          </div>
        </div>

        <aside class="issue-aside" aria-label="Task properties">
          <div class="issue-status-row">
            <select class="filter-select" id="issueStatusSelect" data-task-id="${escapeHtml(task.id)}" aria-label="Status">
              ${['To Do', 'In Progress', 'In Review', 'Done'].map((s) => `<option value="${s}" ${task.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <select class="filter-select" id="issuePrioritySelect" data-task-id="${escapeHtml(task.id)}" aria-label="Priority">
              ${['High', 'Medium', 'Low'].map((pr) => `<option value="${pr}" ${task.priority === pr ? 'selected' : ''}>${pr} Priority</option>`).join('')}
            </select>
          </div>

          <div class="issue-prop-card">
            <div class="issue-prop-heading">Details</div>

            <div class="issue-prop-row">
              <span class="issue-prop-label">Assignee</span>
              <select class="issue-prop-control" id="issueAssigneeSelect" data-task-id="${escapeHtml(task.id)}" aria-label="Assignee">
                ${members.map((m) => `<option value="${escapeHtml(m.id)}" ${task.assigneeId === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
              </select>
            </div>

            <div class="issue-prop-row">
              <span class="issue-prop-label">Project</span>
              <select class="issue-prop-control" id="issueProjectSelect" data-task-id="${escapeHtml(task.id)}" aria-label="Project">
                ${state.projects.map((p) => `<option value="${escapeHtml(p.id)}" ${task.projectId === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
              </select>
            </div>

            <div class="issue-prop-row">
              <span class="issue-prop-label">Due date</span>
              <input class="issue-prop-control" type="date" id="issueDueInput" data-task-id="${escapeHtml(task.id)}" value="${escapeHtml(task.dueDate || '')}" aria-label="Due date">
            </div>

            <div class="issue-prop-row">
              <span class="issue-prop-label">Estimate</span>
              <input class="issue-prop-control" type="text" id="issueEstimateInput" data-task-id="${escapeHtml(task.id)}" value="${escapeHtml(task.estimate || '1h')}" aria-label="Estimate">
            </div>

            <div class="issue-prop-row">
              <span class="issue-prop-label">Updated</span>
              <span style="font-size:12.5px;color:var(--text-secondary);">${escapeHtml(formatRelativeTime(task.updatedAt))}</span>
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function closeAllPopovers() {
    notificationsPopover.hidden = true;
    notificationsBtn.setAttribute('aria-expanded', 'false');
    profileMenu.hidden = true;
    profileBtn.setAttribute('aria-expanded', 'false');
    floatingRowMenu.hidden = true;
    floatingMenuTaskId = null;
  }

  /* ========================================================================
     Event Listeners
     ======================================================================== */

  // Sidebar navigation (single clean delegated listener)
  if (sidebarEl) {
    sidebarEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item[data-view]');
      if (btn && btn.dataset.view) {
        setView(btn.dataset.view);
      }
    });
  } else if (sidebarNav) {
    sidebarNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item[data-view]');
      if (btn && btn.dataset.view) {
        setView(btn.dataset.view);
      }
    });
  }

  document.getElementById('brandLink').addEventListener('click', (e) => {
    e.preventDefault();
    setView('overview');
  });

  // Mobile sidebar drawer
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    appShell.classList.add('is-sidebar-open');
  });
  document.getElementById('sidebarCloseBtn').addEventListener('click', () => {
    appShell.classList.remove('is-sidebar-open');
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', () => {
    appShell.classList.remove('is-sidebar-open');
  });

  // Global search
  globalSearchInput.addEventListener('input', (e) => {
    state.globalSearch = e.target.value;
    saveState();
    render();
  });

  globalSearchClear.addEventListener('click', () => {
    state.globalSearch = '';
    globalSearchInput.value = '';
    saveState();
    render();
    globalSearchInput.focus();
  });

  // Notifications
  notificationsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = notificationsPopover.hidden;
    closeAllPopovers();
    notificationsPopover.hidden = !opening;
    notificationsBtn.setAttribute('aria-expanded', String(opening));
  });

  document.getElementById('markAllReadBtn').addEventListener('click', () => {
    state.notifications.forEach((n) => { n.unread = false; });
    saveState();
    syncChrome();
    showToast('All notifications marked read');
  });

  document.getElementById('notificationsList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-notif-id]');
    if (!btn) return;
    const notif = state.notifications.find((n) => n.id === btn.dataset.notifId);
    if (notif) notif.unread = false;
    closeAllPopovers();
    saveState();
    render();
    if (btn.dataset.taskId) {
      openTaskDetailModal(btn.dataset.taskId);
    }
  });

  // Profile & workspace menu
  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = profileMenu.hidden;
    closeAllPopovers();
    profileMenu.hidden = !opening;
    profileBtn.setAttribute('aria-expanded', String(opening));
  });

  profileMenu.addEventListener('click', (e) => {
    const wsBtn = e.target.closest('[data-workspace]');
    if (wsBtn) {
      state.workspaceFilter = wsBtn.dataset.workspace;
      state.selectedProjectFolder = 'all';
      closeAllPopovers();
      saveState();
      render();
      showToast(`Switched workspace to ${wsBtn.textContent.trim()}`);
      return;
    }

    const btn = e.target.closest('[data-profile-action]');
    if (!btn) return;
    const act = btn.dataset.profileAction;
    closeAllPopovers();
    if (act === 'new-project') {
      openProjectModal();
    } else if (act === 'my-tasks') {
      state.listFilters.onlyMine = true;
      setView('list');
    } else if (act === 'settings') {
      setView('settings');
    } else if (act === 'shortcuts') {
      openHelpModal();
    } else if (act === 'reset') {
      resetDemoData();
    }
  });

  floatingRowMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-float-action]');
    if (!btn || !floatingMenuTaskId) return;
    const taskId = floatingMenuTaskId;
    const act = btn.dataset.floatAction;
    closeAllPopovers();
    if (act === 'open') {
      openTaskDetailModal(taskId);
    } else if (act === 'edit') {
      openTaskModal({ taskId });
    } else if (act === 'duplicate') {
      duplicateTask(taskId);
    } else if (act === 'delete') {
      deleteTask(taskId);
    }
  });

  // Topbar & Sidebar New Task
  document.getElementById('addTaskBtn').addEventListener('click', () => openTaskModal());
  document.getElementById('sidebarNewTaskCard').addEventListener('click', () => openTaskModal());

  // Focus Timer Controls
  function toggleFocusTimer(taskId = null) {
    if (taskId && state.activeFocusTaskId !== taskId) {
      state.activeFocusTaskId = taskId;
      clearInterval(timerState.intervalId);
      timerState.running = false;
      timerState.secondsLeft = 25 * 60;
    }

    if (timerState.running) {
      clearInterval(timerState.intervalId);
      timerState.running = false;
      saveState();
      render();
      showToast('Focus timer paused');
      return;
    }

    timerState.running = true;
    timerState.intervalId = setInterval(() => {
      timerState.secondsLeft -= 1;
      if (timerState.secondsLeft % 60 === 0) {
        state.userProfile.focusMinutesLogged += 1;
        saveState();
      }
      if (timerState.secondsLeft <= 0) {
        clearInterval(timerState.intervalId);
        timerState.running = false;
        timerState.secondsLeft = 25 * 60;
        showToast('25-minute focus session complete');
        render();
        return;
      }
      document.getElementById('sidebarTimerDisplay').textContent = formatTimer(timerState.secondsLeft);
      const dashTimer = document.getElementById('dashActiveTimeVal');
      if (dashTimer) {
        dashTimer.textContent = `${Math.floor(timerState.secondsLeft / 60)}m ${pad2(timerState.secondsLeft % 60)}s`;
      }
    }, 1000);
    saveState();
    render();
    showToast('Focus session started');
  }

  document.getElementById('sidebarTimerToggle').addEventListener('click', () => toggleFocusTimer());

  document.getElementById('sidebarTimerReset').addEventListener('click', () => {
    clearInterval(timerState.intervalId);
    timerState.running = false;
    timerState.secondsLeft = 25 * 60;
    render();
    showToast('Focus timer reset');
  });

  // Task Modal Events
  document.getElementById('taskModalClose').addEventListener('click', closeTaskModal);
  document.getElementById('taskModalCancel').addEventListener('click', closeTaskModal);
  taskModalBackdrop.addEventListener('click', (e) => {
    if (e.target === taskModalBackdrop) closeTaskModal();
  });

  document.getElementById('deleteTaskBtn').addEventListener('click', () => {
    const id = document.getElementById('taskIdInput').value;
    closeTaskModal();
    if (id) deleteTask(id);
  });

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('taskTitleInput').value.trim();
    if (!title) return;

    const existingId = document.getElementById('taskIdInput').value;
    const payload = {
      title,
      projectId: document.getElementById('taskProjectInput').value,
      assigneeId: document.getElementById('taskAssigneeInput').value,
      status: document.getElementById('taskStatusInput').value,
      priority: document.getElementById('taskPriorityInput').value,
      dueDate: document.getElementById('taskDueInput').value,
      estimate: document.getElementById('taskEstimateInput').value.trim() || '1h',
      description: document.getElementById('taskDescInput').value.trim(),
      notes: document.getElementById('taskNotesInput').value.trim(),
      preview: document.getElementById('taskPreviewInput').value,
      updatedAt: Date.now()
    };

    if (existingId) {
      const task = state.tasks.find((t) => t.id === existingId);
      if (task) {
        Object.assign(task, payload);
        task.comments = task.comments || [];
        task.comments.push({
          id: makeId('cm'),
          authorId: state.userProfile.id,
          text: 'updated task details',
          timestamp: Date.now(),
          system: true
        });
      }
      showToast(`Updated "${title}"`);
    } else {
      const newTask = {
        id: makeId('t'),
        ...payload,
        unread: false,
        checklist: [],
        attachments: [],
        comments: [
          {
            id: makeId('cm'),
            authorId: state.userProfile.id,
            text: 'created this task',
            timestamp: Date.now(),
            system: true
          }
        ]
      };
      state.tasks.unshift(newTask);
      state.selectedInboxTaskId = newTask.id;
      showToast(`Created "${title}"`);
    }

    saveState();
    closeTaskModal();
    render();
  });

  // Project Modal Events
  document.getElementById('projectModalClose').addEventListener('click', closeProjectModal);
  document.getElementById('projectModalCancel').addEventListener('click', closeProjectModal);
  projectModalBackdrop.addEventListener('click', (e) => {
    if (e.target === projectModalBackdrop) closeProjectModal();
  });

  projectForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('projectNameInput').value.trim();
    if (!name) return;

    const existingId = document.getElementById('projectIdInput').value;
    const assignees = Array.from(projectForm.querySelectorAll('input[name="projAssignee"]:checked')).map((c) => c.value);
    const payload = {
      name,
      folder: document.getElementById('projectFolderInput').value,
      tone: document.getElementById('projectToneInput').value,
      status: document.getElementById('projectStatusInput').value,
      dueDate: document.getElementById('projectDueInput').value,
      description: document.getElementById('projectDescInput').value.trim() || 'Focused workspace initiative.',
      assignees: assignees.length ? assignees : [state.userProfile.id],
      updatedAt: Date.now()
    };

    if (existingId) {
      const proj = state.projects.find((p) => p.id === existingId);
      if (proj) Object.assign(proj, payload);
      showToast(`Updated project "${name}"`);
    } else {
      state.projects.unshift({
        id: makeId('p'),
        ...payload
      });
      showToast(`Created project "${name}"`);
    }

    saveState();
    closeProjectModal();
    render();
  });

  // Help Modal Events
  document.getElementById('helpModalClose').addEventListener('click', closeHelpModal);
  helpModalBackdrop.addEventListener('click', (e) => {
    if (e.target === helpModalBackdrop) closeHelpModal();
  });

  // Invite Modal Events
  document.getElementById('inviteModalClose').addEventListener('click', closeInviteModal);
  document.getElementById('inviteModalCancel').addEventListener('click', closeInviteModal);
  inviteModalBackdrop.addEventListener('click', (e) => {
    if (e.target === inviteModalBackdrop) closeInviteModal();
  });

  document.getElementById('copyInviteLinkBtn').addEventListener('click', () => {
    const link = `${window.location ? window.location.href : 'https://trail.studio/invite'}`;
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
    showToast('Workspace invite link copied');
  });

  inviteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inviteNameInput').value.trim();
    if (!name) return;
    const role = document.getElementById('inviteRoleInput').value.trim() || 'Collaborator';
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || 'TM';
    const tones = ['sage', 'blue', 'sand', 'stone', 'clay'];
    const newMember = {
      id: makeId('u'),
      name,
      role,
      initials,
      tone: tones[getTeamMembers().length % tones.length]
    };
    state.teamMembers = [...getTeamMembers(), newMember];
    TEAM_MEMBERS.splice(0, TEAM_MEMBERS.length, ...state.teamMembers);
    saveState();
    closeInviteModal();
    render();
    showToast(`Added ${name} to workspace`);
  });

  // Jira-Style In-Page Task Detail Modal Events
  taskDetailModalBackdrop.addEventListener('click', (e) => {
    if (e.target === taskDetailModalBackdrop) closeTaskDetailModal();
  });

  taskDetailModalBody.addEventListener('click', (e) => {
    if (e.target.closest('#taskDetailModalClose')) {
      closeTaskDetailModal();
      return;
    }

    const toggleBtn = e.target.closest('[data-issue-toggle]');
    if (toggleBtn) {
      toggleTaskComplete(toggleBtn.dataset.issueToggle);
      return;
    }

    const editBtn = e.target.closest('[data-issue-edit]');
    if (editBtn) {
      const id = editBtn.dataset.issueEdit;
      closeTaskDetailModal();
      openTaskModal({ taskId: id });
      return;
    }

    const delBtn = e.target.closest('[data-issue-delete]');
    if (delBtn) {
      const id = delBtn.dataset.issueDelete;
      closeTaskDetailModal();
      deleteTask(id);
      return;
    }

    const checkBtn = e.target.closest('[data-issue-check]');
    if (checkBtn) {
      const task = state.tasks.find((t) => t.id === checkBtn.dataset.issueCheck);
      if (task && task.checklist) {
        const item = task.checklist.find((c) => c.id === checkBtn.dataset.checkId);
        if (item) {
          item.done = !item.done;
          task.updatedAt = Date.now();
          saveState();
          render();
          showToast(item.done ? 'Subtask completed' : 'Subtask reopened');
        }
      }
      return;
    }

    const attBtn = e.target.closest('[data-preview-attachment]');
    if (attBtn) {
      showToast(`Opened preview for ${attBtn.dataset.previewAttachment}`);
    }
  });

  taskDetailModalBody.addEventListener('change', (e) => {
    const taskId = e.target.dataset.taskId;
    if (!taskId) return;
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (e.target.id === 'issueStatusSelect') {
      updateTaskStatus(taskId, e.target.value);
    } else if (e.target.id === 'issuePrioritySelect') {
      task.priority = e.target.value;
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast(`Priority set to ${task.priority}`);
    } else if (e.target.id === 'issueAssigneeSelect') {
      task.assigneeId = e.target.value;
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast(`Assigned to ${getMember(task.assigneeId).name}`);
    } else if (e.target.id === 'issueProjectSelect') {
      task.projectId = e.target.value;
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast(`Moved to ${getProject(task.projectId).name}`);
    } else if (e.target.id === 'issueDueInput') {
      task.dueDate = e.target.value;
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Due date updated');
    } else if (e.target.id === 'issueEstimateInput') {
      task.estimate = e.target.value.trim() || '1h';
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Estimate updated');
    }
  });

  taskDetailModalBody.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskId = e.target.dataset.taskId;
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (e.target.id === 'issueChecklistForm') {
      const input = document.getElementById('issueChecklistInput');
      const text = input ? input.value.trim() : '';
      if (!text) return;
      task.checklist = task.checklist || [];
      task.checklist.push({ id: makeId('chk'), text, done: false });
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Subtask added');
    } else if (e.target.id === 'issueCommentForm') {
      const input = document.getElementById('issueCommentInput');
      const text = input ? input.value.trim() : '';
      if (!text) return;
      task.comments = task.comments || [];
      task.comments.push({
        id: makeId('cm'),
        authorId: state.userProfile.id,
        text,
        timestamp: Date.now(),
        system: false
      });
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Comment posted');
    }
  });

  taskDetailModalBody.addEventListener('keydown', (e) => {
    if (e.target.id === 'issueCommentInput' && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      const form = document.getElementById('issueCommentForm');
      if (form) form.requestSubmit();
    }
  });

  /* ========================================================================
     Delegated Events Inside #mainContent
     ======================================================================== */

  mainContent.addEventListener('click', (e) => {
    // 1. Toggle task complete
    const toggleBtn = e.target.closest('[data-toggle-task]');
    if (toggleBtn) {
      e.stopPropagation();
      toggleTaskComplete(toggleBtn.dataset.toggleTask);
      return;
    }

    // 2. Open Jira-style Task Detail Modal on the current page
    const openInboxBtn = e.target.closest('[data-open-inbox]');
    if (openInboxBtn) {
      openTaskDetailModal(openInboxBtn.dataset.openInbox);
      return;
    }

    // 3. Edit task
    const editBtn = e.target.closest('[data-edit-task]');
    if (editBtn) {
      e.stopPropagation();
      openTaskModal({ taskId: editBtn.dataset.editTask });
      return;
    }

    // 4. More actions menu in table (floating to avoid scroll clipping)
    const moreBtn = e.target.closest('[data-more-task]');
    if (moreBtn) {
      e.stopPropagation();
      const targetId = moreBtn.dataset.moreTask;
      const wasSameOpen = !floatingRowMenu.hidden && floatingMenuTaskId === targetId;
      closeAllPopovers();
      if (!wasSameOpen) {
        floatingMenuTaskId = targetId;
        const rect = moreBtn.getBoundingClientRect();
        floatingRowMenu.hidden = false;
        const menuHeight = floatingRowMenu.offsetHeight || 150;
        const openUp = rect.bottom + menuHeight + 12 > window.innerHeight;
        floatingRowMenu.style.top = openUp ? `${Math.max(8, rect.top - menuHeight - 6)}px` : `${rect.bottom + 6}px`;
        floatingRowMenu.style.left = `${Math.max(8, rect.right - 175)}px`;
      }
      return;
    }

    // 5. Navigation shortcuts inside view
    const navViewBtn = e.target.closest('[data-nav-view]');
    if (navViewBtn) {
      setView(navViewBtn.dataset.navView);
      return;
    }

    // 6. Filter tasks by project from Overview or Projects gallery
    const filterProjBtn = e.target.closest('[data-filter-project]');
    if (filterProjBtn) {
      state.listFilters.project = filterProjBtn.dataset.filterProject;
      state.listFilters.onlyMine = false;
      setView('list');
      return;
    }

    // 7. Projects Gallery actions
    const folderBtn = e.target.closest('[data-select-folder]');
    if (folderBtn) {
      const next = folderBtn.dataset.selectFolder;
      state.selectedProjectFolder = (folderBtn.classList.contains('folder-card') && state.selectedProjectFolder === next)
        ? 'all'
        : next;
      saveState();
      render();
      return;
    }

    const editProjBtn = e.target.closest('[data-edit-project]');
    if (editProjBtn) {
      openProjectModal(editProjBtn.dataset.editProject);
      return;
    }

    const addTaskProjBtn = e.target.closest('[data-add-task-project]');
    if (addTaskProjBtn) {
      openTaskModal({ projectId: addTaskProjBtn.dataset.addTaskProject });
      return;
    }

    if (e.target.closest('#galleryAddProjectBtn') || e.target.closest('#folderAddSlotBtn')) {
      openProjectModal();
      return;
    }

    // 8. List view toolbar actions
    if (e.target.closest('#toggleOnlyMineBtn')) {
      state.listFilters.onlyMine = !state.listFilters.onlyMine;
      saveState();
      render();
      return;
    }

    if (e.target.closest('#clearListFiltersBtn') || e.target.closest('#emptyClearFiltersBtn')) {
      state.globalSearch = '';
      globalSearchInput.value = '';
      state.listFilters = { status: 'all', priority: 'all', project: 'all', assignee: 'all', sortBy: 'dueDate', onlyMine: false };
      saveState();
      render();
      return;
    }

    if (e.target.closest('#emptyAddTaskBtn')) {
      openTaskModal();
      return;
    }

    // 9. Inbox actions
    const inboxTabBtn = e.target.closest('[data-inbox-tab]');
    if (inboxTabBtn) {
      state.inboxTab = inboxTabBtn.dataset.inboxTab;
      saveState();
      render();
      return;
    }

    const selectInboxBtn = e.target.closest('[data-select-inbox]');
    if (selectInboxBtn) {
      state.selectedInboxTaskId = selectInboxBtn.dataset.selectInbox;
      saveState();
      render();
      return;
    }

    const checkItemBtn = e.target.closest('[data-toggle-check]');
    if (checkItemBtn) {
      const task = state.tasks.find((t) => t.id === checkItemBtn.dataset.toggleCheck);
      if (task && task.checklist) {
        const item = task.checklist.find((c) => c.id === checkItemBtn.dataset.checkId);
        if (item) {
          item.done = !item.done;
          task.updatedAt = Date.now();
          saveState();
          render();
          showToast(item.done ? 'Checklist item completed' : 'Checklist item unchecked');
        }
      }
      return;
    }

    const attBtn = e.target.closest('[data-preview-attachment]');
    if (attBtn) {
      showToast(`Opened preview for ${attBtn.dataset.previewAttachment}`);
      return;
    }

    // 10. Dashboard bento controls (pin project, focus play/pause, mini calendar arrows)
    const starProjBtn = e.target.closest('[data-star-project]');
    if (starProjBtn) {
      const proj = state.projects.find((p) => p.id === starProjBtn.dataset.starProject);
      if (proj) {
        proj.starred = !proj.starred;
        saveState();
        render();
        showToast(proj.starred ? `Pinned "${proj.name}" to dashboard` : `Unpinned "${proj.name}"`);
      }
      return;
    }

    const focusPlayBtn = e.target.closest('[data-focus-play]');
    if (focusPlayBtn) {
      toggleFocusTimer(focusPlayBtn.dataset.focusPlay);
      return;
    }

    if (e.target.closest('#miniCalPrevBtn')) {
      const base = state.miniCalendarMonth || todayISO().slice(0, 7);
      const [y, m] = base.split('-').map(Number);
      const dt = new Date(y, m - 2, 1);
      state.miniCalendarMonth = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
      saveState();
      render();
      return;
    }

    if (e.target.closest('#miniCalNextBtn')) {
      const base = state.miniCalendarMonth || todayISO().slice(0, 7);
      const [y, m] = base.split('-').map(Number);
      const dt = new Date(y, m, 1);
      state.miniCalendarMonth = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
      saveState();
      render();
      return;
    }

    // 10b. Board add task in column & sprint banner controls
    const addStatusBtn = e.target.closest('[data-add-task-status]');
    if (addStatusBtn) {
      openTaskModal({ status: addStatusBtn.dataset.addTaskStatus });
      return;
    }

    if (e.target.closest('#invitePeopleBtn')) {
      openInviteModal();
      return;
    }

    if (e.target.closest('#boardFocusSearchBtn')) {
      globalSearchInput.focus();
      return;
    }

    if (e.target.closest('#boardFilterToggleBtn')) {
      state.boardFiltersVisible = !state.boardFiltersVisible;
      saveState();
      render();
      return;
    }

    if (e.target.closest('#boardSwitchToListBtn')) {
      setView('list');
      return;
    }

    if (e.target.closest('#clearBoardFiltersBtn')) {
      state.boardFilters = { project: 'all', priority: 'all', assignee: 'all' };
      saveState();
      render();
      return;
    }

    // 11. Calendar controls
    const jumpCalBtn = e.target.closest('[data-jump-calendar]');
    if (jumpCalBtn) {
      const iso = jumpCalBtn.dataset.jumpCalendar;
      state.selectedCalendarDate = iso;
      state.calendarMonth = iso.slice(0, 7);
      setView('calendar');
      return;
    }

    const selectDateCell = e.target.closest('[data-select-date]');
    if (selectDateCell) {
      state.selectedCalendarDate = selectDateCell.dataset.selectDate;
      saveState();
      render();
      return;
    }

    const addDateTaskBtn = e.target.closest('[data-add-task-date]');
    if (addDateTaskBtn) {
      openTaskModal({ dueDate: addDateTaskBtn.dataset.addTaskDate });
      return;
    }

    if (e.target.closest('#calPrevBtn')) {
      const [y, m] = state.calendarMonth.split('-').map(Number);
      const dt = new Date(y, m - 2, 1);
      state.calendarMonth = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
      saveState();
      render();
      return;
    }

    if (e.target.closest('#calNextBtn')) {
      const [y, m] = state.calendarMonth.split('-').map(Number);
      const dt = new Date(y, m, 1);
      state.calendarMonth = `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
      saveState();
      render();
      return;
    }

    if (e.target.closest('#calTodayBtn')) {
      const iso = todayISO();
      state.calendarMonth = iso.slice(0, 7);
      state.selectedCalendarDate = iso;
      saveState();
      render();
      return;
    }

    // 12. Settings reset button
    if (e.target.closest('#settingsResetDemoBtn')) {
      resetDemoData();
    }
  });

  // Delegated inputs / selects inside #mainContent
  mainContent.addEventListener('input', (e) => {
    if (e.target.id === 'listSearchInput') {
      state.globalSearch = e.target.value;
      globalSearchInput.value = state.globalSearch;
      saveState();
      render();
    } else if (e.target.id === 'inboxSearchInput') {
      state.inboxSearch = e.target.value;
      saveState();
      render();
    }
  });

  mainContent.addEventListener('change', (e) => {
    const id = e.target.id;
    if (id === 'filterStatus') { state.listFilters.status = e.target.value; saveState(); render(); }
    else if (id === 'filterPriority') { state.listFilters.priority = e.target.value; saveState(); render(); }
    else if (id === 'filterProject') { state.listFilters.project = e.target.value; saveState(); render(); }
    else if (id === 'filterAssignee') { state.listFilters.assignee = e.target.value; saveState(); render(); }
    else if (id === 'sortTasksBy') { state.listFilters.sortBy = e.target.value; saveState(); render(); }
    else if (id === 'boardProjectFilter') { state.boardFilters.project = e.target.value; saveState(); render(); }
    else if (id === 'boardPriorityFilter') { state.boardFilters.priority = e.target.value; saveState(); render(); }
    else if (id === 'boardAssigneeFilter') { state.boardFilters.assignee = e.target.value; saveState(); render(); }
    else if (id === 'projectStatusFilter') { state.projectStatusFilter = e.target.value; saveState(); render(); }
    else if (id === 'projectFolderSelect') { state.selectedProjectFolder = e.target.value; saveState(); render(); }
    else if (id === 'projectSortBy') { state.projectSortBy = e.target.value; saveState(); render(); }
    else if (id === 'detailStatusSelect') {
      updateTaskStatus(e.target.dataset.taskId, e.target.value);
    } else if (e.target.dataset.quickStatus) {
      updateTaskStatus(e.target.dataset.quickStatus, e.target.value);
    }
  });

  // Delegated form submissions inside #mainContent (comments, checklist, settings)
  mainContent.addEventListener('submit', (e) => {
    if (e.target.id === 'commentComposerForm') {
      e.preventDefault();
      const input = document.getElementById('commentTextInput');
      const text = input.value.trim();
      if (!text) return;
      const task = state.tasks.find((t) => t.id === e.target.dataset.taskId);
      if (!task) return;
      task.comments = task.comments || [];
      task.comments.push({
        id: makeId('cm'),
        authorId: state.userProfile.id,
        text,
        timestamp: Date.now(),
        system: false
      });
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Comment posted');
      return;
    }

    if (e.target.id === 'addChecklistForm') {
      e.preventDefault();
      const input = document.getElementById('newChecklistInput');
      const text = input.value.trim();
      if (!text) return;
      const task = state.tasks.find((t) => t.id === e.target.dataset.taskId);
      if (!task) return;
      task.checklist = task.checklist || [];
      task.checklist.push({ id: makeId('chk'), text, done: false });
      task.updatedAt = Date.now();
      saveState();
      render();
      showToast('Checklist item added');
      return;
    }

    if (e.target.id === 'settingsForm') {
      e.preventDefault();
      const name = document.getElementById('settingsNameInput').value.trim();
      const role = document.getElementById('settingsRoleInput').value.trim();
      const defView = document.getElementById('settingsDefaultView').value;
      if (name) state.userProfile.name = name;
      state.userProfile.role = role || 'Member';
      state.userProfile.defaultView = defView;
      saveState();
      syncChrome();
      showToast('Settings saved');
    }
  });

  // Ctrl/Cmd + Enter inside comment textarea
  mainContent.addEventListener('keydown', (e) => {
    if (e.target.id === 'commentTextInput' && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      const form = document.getElementById('commentComposerForm');
      if (form) form.requestSubmit();
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.priority-row-main, .calendar-cell')) {
      e.preventDefault();
      e.target.click();
    }
  });

  /* ========================================================================
     Kanban Board Drag & Drop
     ======================================================================== */

  mainContent.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.board-card');
    if (!card) return;
    draggedTaskId = card.dataset.taskId;
    card.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggedTaskId);
  });

  mainContent.addEventListener('dragend', (e) => {
    const card = e.target.closest('.board-card');
    if (card) card.classList.remove('is-dragging');
    document.querySelectorAll('.board-column.is-drag-over').forEach((col) => col.classList.remove('is-drag-over'));
    draggedTaskId = null;
  });

  mainContent.addEventListener('dragover', (e) => {
    const col = e.target.closest('.board-column');
    if (!col) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    col.classList.add('is-drag-over');
  });

  mainContent.addEventListener('dragleave', (e) => {
    const col = e.target.closest('.board-column');
    if (!col) return;
    if (!col.contains(e.relatedTarget)) {
      col.classList.remove('is-drag-over');
    }
  });

  mainContent.addEventListener('drop', (e) => {
    const col = e.target.closest('.board-column');
    if (!col) return;
    e.preventDefault();
    col.classList.remove('is-drag-over');
    const taskId = draggedTaskId || e.dataTransfer.getData('text/plain');
    const targetStatus = col.dataset.boardColumn;
    if (taskId && targetStatus) {
      updateTaskStatus(taskId, targetStatus);
    }
  });

  /* ========================================================================
     Global Clicks & Keyboard Navigation
     ======================================================================== */

  document.addEventListener('click', (e) => {
    if (
      !e.target.closest('.topbar-action-wrap') &&
      !e.target.closest('.workspace-switcher-wrap') &&
      !e.target.closest('.row-actions') &&
      !e.target.closest('.floating-row-menu')
    ) {
      closeAllPopovers();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllPopovers();
      appShell.classList.remove('is-sidebar-open');
      if (!taskDetailModalBackdrop.hidden) closeTaskDetailModal();
      if (!taskModalBackdrop.hidden) closeTaskModal();
      if (!projectModalBackdrop.hidden) closeProjectModal();
      if (!helpModalBackdrop.hidden) closeHelpModal();
      if (!inviteModalBackdrop.hidden) closeInviteModal();
      return;
    }

    // Ignore single-key shortcuts while typing in inputs/textareas/selects
    const tag = document.activeElement ? document.activeElement.tagName : '';
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);
    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      globalSearchInput.focus();
    } else if (e.key.toLowerCase() === 'n') {
      e.preventDefault();
      openTaskModal();
    } else if (e.key === '1') setView('overview');
    else if (e.key === '2') setView('projects');
    else if (e.key === '3') setView('list');
    else if (e.key === '4') setView('board');
    else if (e.key === '5') setView('calendar');
  });

  /* ========================================================================
     Initialize
     ======================================================================== */

  if (!localStorage.getItem(STORAGE_KEY) && state.userProfile.defaultView) {
    state.activeView = state.userProfile.defaultView;
  }
  saveState();
  render();
})();
