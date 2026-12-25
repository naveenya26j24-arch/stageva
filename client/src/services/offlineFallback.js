import {
  OFFLINE_FOLK_FORMS,
  OFFLINE_GALLERY,
  OFFLINE_GUIDES,
  OFFLINE_MILESTONES,
  OFFLINE_PLANS,
  OFFLINE_QUIZ,
  OFFLINE_VIDEOS,
} from './offlineSeedData';

const STORE_KEY = 'stageva_offline_store_v1';

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore storage read error
  }
  const initial = {
    folkForms: OFFLINE_FOLK_FORMS,
    guides: OFFLINE_GUIDES,
    videos: OFFLINE_VIDEOS,
    gallery: OFFLINE_GALLERY,
    quiz: OFFLINE_QUIZ,
    plans: OFFLINE_PLANS,
    calendarEvents: [],
    milestones: OFFLINE_MILESTONES,
    bookmarks: [],
    feedback: [],
    users: [],
  };
  saveStore(initial);
  return initial;
}

function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

function computeReadiness(plan) {
  const list = plan.checklist || [];
  if (list.length === 0) return 0;
  const done = list.filter((i) => i.completed || i.status === 'Completed').length;
  return Math.round((done / list.length) * 100);
}

function decoratePlan(plan, forms) {
  const linked =
    typeof plan.folkForm === 'string'
      ? forms.find((f) => f._id === plan.folkForm) || null
      : plan.folkForm || null;
  return {
    ...plan,
    folkForm: linked,
    readinessPercent: computeReadiness(plan),
  };
}

function includesTerm(text = '', q = '') {
  return String(text || '').toLowerCase().includes(q);
}

export async function handleOfflineRequest(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const [rawPath, rawQuery = ''] = endpoint.split('?');
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const params = new URLSearchParams(rawQuery);

  let body = {};
  if (options.body && typeof options.body === 'string') {
    try {
      body = JSON.parse(options.body);
    } catch {
      body = {};
    }
  }

  const store = loadStore();

  // Health
  if (path === '/health') {
    return {
      success: true,
      service: 'Stageva Offline Archive',
      database: 'offline-ready',
      timestamp: new Date().toISOString(),
    };
  }

  // Folk Forms Categories
  if (path === '/folk-forms/categories' && method === 'GET') {
    const catMap = new Map();
    const regMap = new Map();
    const stMap = new Map();
    for (const f of store.folkForms) {
      catMap.set(f.category, (catMap.get(f.category) || 0) + 1);
      regMap.set(f.region, (regMap.get(f.region) || 0) + 1);
      if (f.state) stMap.set(f.state, (stMap.get(f.state) || 0) + 1);
    }
    return {
      success: true,
      data: {
        categories: Array.from(catMap, ([name, count]) => ({ name, count })),
        regions: Array.from(regMap, ([name, count]) => ({ name, count })),
        states: Array.from(stMap, ([name, count]) => ({ name, count })),
      },
    };
  }

  // Folk Forms Suggestions
  if (path === '/folk-forms/suggestions' && method === 'GET') {
    const q = (params.get('q') || '').trim().toLowerCase();
    if (!q) return { success: true, data: [] };
    const matches = store.folkForms
      .filter(
        (f) =>
          includesTerm(f.title, q) ||
          includesTerm(f.state, q) ||
          includesTerm(f.region, q) ||
          includesTerm(f.category, q) ||
          includesTerm(f.originPlace, q)
      )
      .slice(0, 8)
      .map((m) => ({
        label: m.title,
        type: 'Performance',
        slug: m.slug,
        meta: `${m.state || m.originPlace} · ${m.category}`,
      }));
    return { success: true, data: matches };
  }

  // Folk Forms List & Create
  if (path === '/folk-forms' && method === 'GET') {
    const search = (params.get('search') || '').trim().toLowerCase();
    const region = params.get('region') || 'All';
    const state = params.get('state') || 'All';
    const category = params.get('category') || 'All';
    const difficulty = params.get('difficulty') || 'All';
    const featured = params.get('featured');
    const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(params.get('limit'), 10) || 24));

    const filtered = store.folkForms.filter((f) => {
      if (region !== 'All' && f.region !== region) return false;
      if (state !== 'All' && f.state !== state) return false;
      if (category !== 'All' && f.category !== category) return false;
      if (difficulty !== 'All' && f.difficulty !== difficulty) return false;
      if (featured === 'true' && !f.featured) return false;
      if (search) {
        const hit =
          includesTerm(f.title, search) ||
          includesTerm(f.originPlace, search) ||
          includesTerm(f.state, search) ||
          includesTerm(f.region, search) ||
          includesTerm(f.category, search) ||
          includesTerm(f.summary, search) ||
          (f.instruments || []).some((inst) => includesTerm(inst, search));
        if (!hit) return false;
      }
      return true;
    });

    const regions = [...new Set(store.folkForms.map((f) => f.region))].sort();
    const states = [...new Set(store.folkForms.map((f) => f.state).filter(Boolean))].sort();
    const categories = [...new Set(store.folkForms.map((f) => f.category))].sort();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const paged = filtered.slice((page - 1) * limit, page * limit);

    return {
      success: true,
      count: paged.length,
      total,
      page,
      limit,
      totalPages,
      filters: { regions, states, categories, difficulties: ['Beginner', 'Intermediate', 'Advanced'] },
      data: paged,
    };
  }

  if (path === '/folk-forms' && method === 'POST') {
    const slug = String(body.title || 'tradition')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const created = {
      _id: `ff-${Date.now()}`,
      ...body,
      slug,
      instruments: Array.isArray(body.instruments)
        ? body.instruments
        : String(body.instruments || '').split(',').map((s) => s.trim()).filter(Boolean),
      costumesAndProps: Array.isArray(body.costumesAndProps)
        ? body.costumesAndProps
        : String(body.costumesAndProps || '').split(',').map((s) => s.trim()).filter(Boolean),
    };
    store.folkForms.unshift(created);
    saveStore(store);
    return { success: true, data: created };
  }

  if (path.startsWith('/folk-forms/') && method === 'GET') {
    const idOrSlug = decodeURIComponent(path.replace('/folk-forms/', '')).toLowerCase();
    const found = store.folkForms.find(
      (f) => f._id.toLowerCase() === idOrSlug || f.slug.toLowerCase() === idOrSlug
    );
    if (!found) {
      const err = new Error('Folk performance form not found');
      err.status = 404;
      throw err;
    }
    return {
      success: true,
      data: {
        ...found,
        relatedResources: store.guides.slice(0, 3),
        relatedForms: store.folkForms.filter((f) => f._id !== found._id).slice(0, 3),
      },
    };
  }

  // Resources Dashboard, Stats, Guides
  if (path === '/resources/stats' && method === 'GET') {
    const regions = new Set(store.folkForms.map((f) => f.region));
    const activePlansCount = store.plans.filter((p) =>
      ['Rehearsing', 'Stage-Ready'].includes(p.status)
    ).length;
    return {
      success: true,
      data: {
        folkFormsCount: store.folkForms.length,
        plansCount: store.plans.length,
        guidesCount: store.guides.length,
        regionsCount: regions.size,
        activePlansCount,
      },
    };
  }

  if (path === '/resources/dashboard' && method === 'GET') {
    const regions = new Set(store.folkForms.map((f) => f.region));
    const catMap = new Map();
    store.folkForms.forEach((f) => catMap.set(f.category, (catMap.get(f.category) || 0) + 1));
    return {
      success: true,
      data: {
        stats: {
          folkFormsCount: store.folkForms.length,
          plansCount: store.plans.length,
          guidesCount: store.guides.length,
          regionsCount: regions.size,
          activePlansCount: store.plans.filter((p) => ['Rehearsing', 'Stage-Ready'].includes(p.status)).length,
        },
        featuredForms: store.folkForms.filter((f) => f.featured).slice(0, 4),
        recentForms: store.folkForms.slice(0, 4),
        popularCategories: Array.from(catMap, ([name, count]) => ({ name, count })),
        upcomingPlans: store.plans.map((p) => decoratePlan(p, store.folkForms)),
        learningShortcuts: store.guides.slice(0, 4),
      },
    };
  }

  if (path === '/resources/guides' && method === 'GET') {
    const category = params.get('category') || 'All';
    const search = (params.get('search') || '').trim().toLowerCase();
    const list = store.guides.filter((g) => {
      if (category !== 'All' && g.category !== category) return false;
      if (search) {
        return (
          includesTerm(g.title, search) ||
          includesTerm(g.summary, search) ||
          includesTerm(g.content, search) ||
          includesTerm(g.author, search)
        );
      }
      return true;
    });
    return { success: true, count: list.length, data: list };
  }

  if (path.startsWith('/resources/guides/') && method === 'GET') {
    const idOrSlug = decodeURIComponent(path.replace('/resources/guides/', '')).toLowerCase();
    const guide = store.guides.find(
      (g) => g._id.toLowerCase() === idOrSlug || (g.slug || '').toLowerCase() === idOrSlug
    );
    if (!guide) {
      const err = new Error('Learning article not found');
      err.status = 404;
      throw err;
    }
    return { success: true, data: guide };
  }

  // Videos
  if (path === '/videos' && method === 'GET') {
    const category = params.get('category') || 'All';
    const search = (params.get('search') || '').trim().toLowerCase();
    const list = store.videos.filter((v) => {
      if (category !== 'All' && v.category !== category) return false;
      if (search) {
        return includesTerm(v.title, search) || includesTerm(v.description, search) || includesTerm(v.region, search);
      }
      return true;
    });
    return { success: true, count: list.length, data: list };
  }

  if (path.startsWith('/videos/') && method === 'GET') {
    const idOrSlug = decodeURIComponent(path.replace('/videos/', '')).toLowerCase();
    const video = store.videos.find(
      (v) => v._id.toLowerCase() === idOrSlug || v.slug.toLowerCase() === idOrSlug
    );
    if (!video) {
      const err = new Error('Video not found');
      err.status = 404;
      throw err;
    }
    return {
      success: true,
      data: {
        ...video,
        relatedVideos: store.videos.filter((v) => v._id !== video._id && v.category === video.category),
      },
    };
  }

  // Gallery
  if (path === '/gallery' && method === 'GET') {
    const category = params.get('category') || 'All';
    const search = (params.get('search') || '').trim().toLowerCase();
    const list = store.gallery.filter((img) => {
      if (category !== 'All' && img.category !== category) return false;
      if (search) {
        return (
          includesTerm(img.title, search) ||
          includesTerm(img.state, search) ||
          includesTerm(img.caption, search)
        );
      }
      return true;
    });
    return { success: true, count: list.length, data: list };
  }

  // Quiz
  if (path === '/quiz' && method === 'GET') {
    const category = params.get('category') || 'All';
    const categories = [...new Set(store.quiz.map((q) => q.category))].sort();
    const list = store.quiz
      .filter((q) => category === 'All' || q.category === category)
      .map(({ correctIndex, explanation, ...safe }) => safe);
    return { success: true, count: list.length, categories, data: list };
  }

  if (path === '/quiz/submit' && method === 'POST') {
    const answers = Array.isArray(body.answers) ? body.answers : [];
    let score = 0;
    const results = answers
      .map((a) => {
        const q = store.quiz.find((item) => item._id === a.questionId);
        if (!q) return null;
        const selectedIndex = Number(a.selectedIndex);
        const isCorrect = selectedIndex === q.correctIndex;
        if (isCorrect) score += 1;
        return {
          questionId: q._id,
          question: q.question,
          options: q.options,
          selectedIndex,
          correctIndex: q.correctIndex,
          isCorrect,
          explanation: q.explanation,
        };
      })
      .filter(Boolean);
    const total = results.length;
    return {
      success: true,
      data: {
        score,
        total,
        percentage: total > 0 ? Math.round((score / total) * 100) : 0,
        results,
      },
    };
  }

  // Plans & Tasks & Rehearsals
  if (path === '/plans' && method === 'GET') {
    const status = params.get('status') || 'All';
    const search = (params.get('search') || '').trim().toLowerCase();
    const list = store.plans
      .filter((p) => {
        if (status !== 'All' && p.status !== status) return false;
        if (search) {
          return includesTerm(p.title, search) || includesTerm(p.folkFormName, search) || includesTerm(p.venue, search);
        }
        return true;
      })
      .map((p) => decoratePlan(p, store.folkForms));
    return { success: true, count: list.length, data: list };
  }

  if (path === '/plans' && method === 'POST') {
    const linked = store.folkForms.find((f) => f._id === body.folkFormId) || null;
    const created = {
      _id: `plan-${Date.now()}`,
      title: body.title || 'Stage Performance Plan',
      description: body.description || '',
      performanceType: body.performanceType || linked?.category || 'Folk Dance',
      folkForm: linked ? linked._id : null,
      folkFormName: linked ? linked.title : body.folkFormName || 'Folk Performance',
      performerGroup: body.performerGroup || 'Learner Ensemble',
      eventDate: body.eventDate || '',
      eventTime: body.eventTime || '',
      venue: body.venue || 'Community Auditorium',
      stageType: body.stageType || 'Proscenium',
      status: body.status || 'Draft',
      costumeNotes: body.costumeNotes || '',
      musicAndCueNotes: body.musicAndCueNotes || '',
      additionalNotes: body.additionalNotes || '',
      checklist: [
        { _id: `chk-${Date.now()}-1`, title: 'Rehearse core footwork & posture', category: 'Choreography', status: 'Pending', completed: false },
        { _id: `chk-${Date.now()}-2`, title: 'Confirm instruments & costumes', category: 'Costume & Props', status: 'Pending', completed: false },
      ],
      rehearsals: [],
    };
    store.plans.unshift(created);
    saveStore(store);
    return { success: true, data: decoratePlan(created, store.folkForms) };
  }

  const planMatch = path.match(/^\/plans\/([^/]+)$/);
  if (planMatch) {
    const planId = planMatch[1];
    const idx = store.plans.findIndex((p) => p._id === planId);
    if (idx === -1) {
      const err = new Error('Performance plan not found');
      err.status = 404;
      throw err;
    }
    if (method === 'GET') return { success: true, data: decoratePlan(store.plans[idx], store.folkForms) };
    if (method === 'PATCH') {
      store.plans[idx] = { ...store.plans[idx], ...body };
      saveStore(store);
      return { success: true, data: decoratePlan(store.plans[idx], store.folkForms) };
    }
    if (method === 'DELETE') {
      store.plans.splice(idx, 1);
      saveStore(store);
      return { success: true, message: 'Performance plan deleted' };
    }
  }

  const checklistMatch = path.match(/^\/plans\/([^/]+)\/checklist(?:\/([^/]+))?$/);
  if (checklistMatch) {
    const [, planId, itemId] = checklistMatch;
    const plan = store.plans.find((p) => p._id === planId);
    if (!plan) throw new Error('Performance plan not found');
    if (method === 'POST') {
      const status = body.status || 'Pending';
      plan.checklist.push({
        _id: `chk-${Date.now()}`,
        title: body.title,
        description: body.description || '',
        category: body.category || 'Logistics',
        dueDate: body.dueDate || '',
        assignee: body.assignee || '',
        status,
        completed: status === 'Completed',
      });
      saveStore(store);
      return { success: true, data: decoratePlan(plan, store.folkForms) };
    }
    if (method === 'PATCH' && itemId) {
      const item = plan.checklist.find((i) => i._id === itemId);
      if (item) {
        Object.assign(item, body);
        if (body.status !== undefined) item.completed = body.status === 'Completed';
        else if (body.completed !== undefined) item.status = body.completed ? 'Completed' : 'Pending';
        saveStore(store);
      }
      return { success: true, data: decoratePlan(plan, store.folkForms) };
    }
    if (method === 'DELETE' && itemId) {
      plan.checklist = plan.checklist.filter((i) => i._id !== itemId);
      saveStore(store);
      return { success: true, data: decoratePlan(plan, store.folkForms) };
    }
  }

  const rehMatch = path.match(/^\/plans\/([^/]+)\/rehearsals(?:\/([^/]+))?$/);
  if (rehMatch) {
    const [, planId, sessionId] = rehMatch;
    const plan = store.plans.find((p) => p._id === planId);
    if (!plan) throw new Error('Performance plan not found');
    if (method === 'POST') {
      plan.rehearsals.push({ _id: `reh-${Date.now()}`, ...body });
      saveStore(store);
      return { success: true, data: decoratePlan(plan, store.folkForms) };
    }
    if (method === 'DELETE' && sessionId) {
      plan.rehearsals = plan.rehearsals.filter((r) => r._id !== sessionId);
      saveStore(store);
      return { success: true, data: decoratePlan(plan, store.folkForms) };
    }
  }

  // Calendar
  if (path === '/calendar' && method === 'GET') {
    const type = params.get('type') || 'All';
    const combined = [...store.calendarEvents.map((e) => ({ ...e, editable: true }))];
    for (const plan of store.plans) {
      if (plan.eventDate) {
        combined.push({
          _id: `plan-perf-${plan._id}`,
          title: `${plan.title} (${plan.folkFormName})`,
          eventType: 'Performance',
          date: plan.eventDate,
          time: plan.eventTime || '18:00',
          location: plan.venue,
          description: plan.description || plan.stageType,
          reminderEnabled: true,
          editable: false,
        });
      }
      for (const r of plan.rehearsals || []) {
        if (r.sessionDate) {
          combined.push({
            _id: `plan-reh-${r._id}`,
            title: `Rehearsal: ${r.focusArea}`,
            eventType: 'Rehearsal',
            date: r.sessionDate,
            time: '17:00',
            location: plan.venue,
            description: plan.title,
            reminderEnabled: true,
            editable: false,
          });
        }
      }
      for (const t of plan.checklist || []) {
        if (t.dueDate) {
          combined.push({
            _id: `plan-task-${t._id}`,
            title: `Deadline: ${t.title}`,
            eventType: t.completed ? 'Task' : 'Deadline',
            date: t.dueDate,
            time: '12:00',
            location: plan.title,
            description: t.category,
            reminderEnabled: !t.completed,
            editable: false,
          });
        }
      }
    }
    const list = type === 'All' ? combined : combined.filter((i) => i.eventType === type);
    list.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    return { success: true, count: list.length, data: list };
  }

  if (path === '/calendar' && method === 'POST') {
    const created = { _id: `cal-${Date.now()}`, ...body, editable: true };
    store.calendarEvents.push(created);
    saveStore(store);
    return { success: true, data: created };
  }

  if (path.startsWith('/calendar/') && method === 'PATCH') {
    const id = path.replace('/calendar/', '');
    const ev = store.calendarEvents.find((e) => e._id === id);
    if (ev) Object.assign(ev, body);
    saveStore(store);
    return { success: true, data: ev };
  }

  if (path.startsWith('/calendar/') && method === 'DELETE') {
    const id = path.replace('/calendar/', '');
    store.calendarEvents = store.calendarEvents.filter((e) => e._id !== id);
    saveStore(store);
    return { success: true, message: 'Deleted' };
  }

  // Milestones & Progress Dashboard
  if (path === '/milestones/dashboard' && method === 'GET') {
    let completedTasks = 0;
    let inProgressTasks = 0;
    let pendingTasks = 0;
    const catMap = new Map();
    const upcomingDeadlines = [];
    const today = new Date().toISOString().slice(0, 10);

    for (const plan of store.plans) {
      for (const task of plan.checklist || []) {
        const cat = task.category || 'Logistics';
        if (!catMap.has(cat)) catMap.set(cat, { category: cat, completed: 0, pending: 0 });
        const row = catMap.get(cat);
        if (task.completed || task.status === 'Completed') {
          completedTasks += 1;
          row.completed += 1;
        } else if (task.status === 'In Progress') {
          inProgressTasks += 1;
          row.pending += 1;
        } else {
          pendingTasks += 1;
          row.pending += 1;
        }
        if (task.dueDate && !task.completed && task.dueDate >= today) {
          upcomingDeadlines.push({
            id: `t-${task._id}`,
            title: task.title,
            date: task.dueDate,
            type: 'Task Deadline',
            status: task.status || 'Pending',
          });
        }
      }
    }
    const totalTasks = completedTasks + inProgressTasks + pendingTasks;
    return {
      success: true,
      data: {
        summary: {
          totalPlans: store.plans.length,
          totalTasks,
          completedTasks,
          inProgressTasks,
          pendingTasks,
          totalMilestones: store.milestones.length,
          achievedMilestones: store.milestones.filter((m) => m.status === 'Achieved').length,
          overallProgressPercent: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        milestones: store.milestones,
        upcomingDeadlines: upcomingDeadlines.slice(0, 8),
        categoryBreakdown: Array.from(catMap.values()),
      },
    };
  }

  if (path === '/milestones' && method === 'POST') {
    const created = { _id: `ms-${Date.now()}`, ...body };
    store.milestones.push(created);
    saveStore(store);
    return { success: true, data: created };
  }

  if (path.startsWith('/milestones/') && method === 'PATCH') {
    const id = path.replace('/milestones/', '');
    const ms = store.milestones.find((m) => m._id === id);
    if (ms) Object.assign(ms, body);
    saveStore(store);
    return { success: true, data: ms };
  }

  if (path.startsWith('/milestones/') && method === 'DELETE') {
    const id = path.replace('/milestones/', '');
    store.milestones = store.milestones.filter((m) => m._id !== id);
    saveStore(store);
    return { success: true, message: 'Milestone deleted' };
  }

  // Bookmarks
  if (path === '/bookmarks' && method === 'GET') {
    const itemType = params.get('itemType') || 'All';
    const list = store.bookmarks.filter((b) => itemType === 'All' || b.itemType === itemType);
    return { success: true, count: list.length, data: list };
  }

  if (path === '/bookmarks' && method === 'POST') {
    const dup = store.bookmarks.find(
      (b) => b.itemType === body.itemType && b.itemId === body.itemId
    );
    if (dup) {
      const err = new Error('This item is already in your bookmarks');
      err.status = 409;
      throw err;
    }
    const created = { _id: `bm-${Date.now()}`, ...body };
    store.bookmarks.unshift(created);
    saveStore(store);
    return { success: true, data: created };
  }

  if (path.startsWith('/bookmarks/target/') && method === 'DELETE') {
    const [, , , itemType, itemId] = path.split('/');
    store.bookmarks = store.bookmarks.filter(
      (b) => !(b.itemType === decodeURIComponent(itemType) && b.itemId === decodeURIComponent(itemId))
    );
    saveStore(store);
    return { success: true, message: 'Removed' };
  }

  if (path.startsWith('/bookmarks/') && method === 'DELETE') {
    const id = path.replace('/bookmarks/', '');
    store.bookmarks = store.bookmarks.filter((b) => b._id !== id);
    saveStore(store);
    return { success: true, message: 'Removed' };
  }

  // Notifications
  if (path === '/notifications/reminders' && method === 'GET') {
    const today = new Date().toISOString().slice(0, 10);
    const reminders = store.plans
      .filter((p) => p.eventDate && p.eventDate >= today)
      .map((p) => ({
        id: `rem-${p._id}`,
        kind: 'Performance',
        title: p.title,
        date: p.eventDate,
        time: p.eventTime || '18:00',
        detail: `${p.folkFormName} at ${p.venue}`,
        routePath: `/planner/${p._id}`,
      }));
    return { success: true, count: reminders.length, data: reminders };
  }

  // Feedback
  if (path === '/feedback' && method === 'POST') {
    const created = { _id: `fb-${Date.now()}`, ...body, status: 'New' };
    store.feedback.unshift(created);
    saveStore(store);
    return { success: true, message: 'Feedback saved locally', data: created };
  }

  // Local Auth fallback when backend is unreachable on standalone mobile device
  if (path === '/auth/check-email') {
    const email = (params.get('email') || '').trim().toLowerCase();
    const exists = store.users.some((u) => u.email === email);
    return { success: true, available: !exists, email };
  }

  if (path === '/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (store.users.some((u) => u.email === email)) {
      const err = new Error('An account with this email already exists');
      err.status = 409;
      throw err;
    }
    const created = {
      _id: `usr-${Date.now()}`,
      name: body.name,
      email,
      password: body.password,
      role: 'user',
      isActive: true,
      bio: '',
      avatarUrl: '',
      createdAt: new Date().toISOString(),
    };
    store.users.push(created);
    saveStore(store);
    const { password: _pw, ...safe } = created;
    return { success: true, message: 'Account created! Please sign in.', data: safe };
  }

  if (path === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const found = store.users.find((u) => u.email === email && u.password === body.password);
    if (!found) {
      const err = new Error('Invalid email or password (register an account first in offline mode)');
      err.status = 401;
      throw err;
    }
    const { password: _pw, ...safe } = found;
    return {
      success: true,
      message: `Welcome back, ${found.name}!`,
      token: `stageva-local-${found._id}`,
      data: safe,
    };
  }

  if (path === '/auth/logout' && method === 'POST') {
    return { success: true, message: 'Signed out' };
  }

  if (path === '/auth/me' && method === 'GET') {
    const rawUser = localStorage.getItem('stageva_user');
    if (rawUser) {
      return { success: true, data: JSON.parse(rawUser) };
    }
  }

  if (path === '/profile' && method === 'GET') {
    const rawUser = localStorage.getItem('stageva_user');
    if (rawUser) {
      return { success: true, data: JSON.parse(rawUser), meta: { cloudinaryEnabled: false } };
    }
  }

  if (path === '/profile' && method === 'PUT') {
    const rawUser = localStorage.getItem('stageva_user');
    const current = rawUser ? JSON.parse(rawUser) : {};
    const updated = { ...current, ...body };
    const idx = store.users.findIndex((u) => u._id === updated._id);
    if (idx !== -1) {
      store.users[idx] = { ...store.users[idx], ...body };
      saveStore(store);
    }
    return { success: true, data: updated };
  }

  return null;
}
