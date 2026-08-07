/* ============================================================
   storage.js — LocalStorage "database" layer for Aetherium Archive
   All persistent data lives here. Every other module talks to
   localStorage exclusively through this file.
   ============================================================ */

const DB_KEYS = {
  USERS: 'aa_users',
  BOOKS: 'aa_books',
  MEMBERS: 'aa_members',
  BORROWS: 'aa_borrows',
  SETTINGS: 'aa_settings',
  SESSION: 'aa_session',
  FAVORITES: 'aa_favorites',
  RECENT: 'aa_recent_views',
  TRASH: 'aa_trash'
};

const Storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Storage read error for', key, e);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage write error for', key, e);
      return false;
    }
  },
  remove(key) {
    localStorage.removeItem(key);
  },
  uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
};

/* ---------------- Seed Data ---------------- */

function seedIfEmpty() {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    const users = [
      { id: 'u_admin', name: 'Archon Vale', username: 'admin', password: 'admin123', role: 'admin', email: 'admin@aetherium.io', avatar: '' },
      { id: 'u_librarian', name: 'Seris Nightingale', username: 'librarian', password: 'lib123', role: 'librarian', email: 'librarian@aetherium.io', avatar: '' },
      { id: 'u_student', name: 'Kael Ardyn', username: 'student', password: 'student123', role: 'student', studentId: 'STU-2091', email: 'student@aetherium.io', avatar: '' }
    ];
    Storage.set(DB_KEYS.USERS, users);
  }

  if (!localStorage.getItem(DB_KEYS.BOOKS)) {
    const genres = ['Dark Fantasy', 'System Progression', 'Regression', 'Apocalypse', 'Cultivation', 'Academy', 'Isekai', 'Mythos'];
    const sample = [
      ['Chronicles of the Ashen Gate', 'Rho Valderin', 'Nightfall Press', 2021, 'Dark Fantasy', 'A fallen knight bargains with a dungeon god to reclaim his shattered kingdom.'],
      ['The Sovereign of Ruin', 'Mirel Thaskar', 'Obsidian Ink', 2020, 'System Progression', 'An outcast archivist awakens a forbidden system that rewrites the laws of power.'],
      ['Requiem for the Last Sun', 'Ilyra Voss', 'Starfall Media', 2019, 'Apocalypse', 'When the sky cracks open, only a librarian with borrowed memories can seal it shut.'],
      ['Ninth Circle Academy', 'Doran Kessick', 'Wraithbound', 2022, 'Academy', 'Rivals turned allies survive a school built atop a sealed abyssal rift.'],
      ['The Regressor\u2019s Grimoire', 'Sana Elkwood', 'Obsidian Ink', 2023, 'Regression', 'Given one more life, a broken hero rewrites his fate one page at a time.'],
      ['Emberborn Ascendant', 'Tovin Draeger', 'Nightfall Press', 2018, 'Cultivation', 'A blacksmith\u2019s son discovers his forge burns with the fire of a dying star.'],
      ['Hollow Court Mythos', 'Perrin Ashwood', 'Wraithbound', 2024, 'Mythos', 'Gods of a forgotten pantheon return to collect a debt owed by mankind.'],
      ['Veil of the Wandering King', 'Corvin Lysse', 'Starfall Media', 2017, 'Isekai', 'Summoned into a world at war, a quiet clerk becomes its most feared strategist.'],
      ['Bloodmoon Cartographer', 'Nessa Fairwind', 'Obsidian Ink', 2022, 'Dark Fantasy', 'A mapmaker charts the paths between dimensions, one grave at a time.'],
      ['The Archive That Devours', 'Halric Stone', 'Nightfall Press', 2023, 'System Progression', 'Every book she reads feeds a hunger that is slowly becoming a god.'],
      ['Starless Genesis', 'Yuven Kade', 'Wraithbound', 2021, 'Apocalypse', 'The last city on earth is powered by the memories of its dead.'],
      ['Path of the Ten Thousand Blades', 'Ameris Kol', 'Starfall Media', 2020, 'Cultivation', 'A swordsman\u2019s ascension is measured not in strength, but in sacrifice.']
    ];
    const books = sample.map((b, i) => ({
      id: Storage.uid('bk'),
      title: b[0],
      author: b[1],
      publisher: b[2],
      year: b[3],
      genre: b[4],
      description: b[5],
      isbn: `978-1-${(10000 + i * 137).toString().padStart(5, '0')}-${i}`,
      copies: 3 + (i % 4),
      available: 2 + (i % 3),
      cover: '',
      status: 'active',
      addedAt: new Date(Date.now() - i * 86400000 * 3).toISOString()
    }));
    Storage.set(DB_KEYS.BOOKS, books);
  }

  if (!localStorage.getItem(DB_KEYS.MEMBERS)) {
    const members = [
      { id: 'm_1', studentId: 'STU-2091', name: 'Kael Ardyn', course: 'Arcane Engineering', year: '3rd Year', email: 'student@aetherium.io', phone: '0917-000-1001', address: 'Sector 7, Hollow Ward', photo: '', status: 'active', joined: '2024-01-14' },
      { id: 'm_2', studentId: 'STU-1187', name: 'Wren Solari', course: 'Dimensional Cartography', year: '2nd Year', email: 'wren.solari@aetherium.io', phone: '0917-000-1002', address: 'Sector 3, Gilded Row', photo: '', status: 'active', joined: '2024-03-02' },
      { id: 'm_3', studentId: 'STU-3325', name: 'Doven Reyk', course: 'Beast Taming', year: '1st Year', email: 'doven.reyk@aetherium.io', phone: '0917-000-1003', address: 'Sector 9, Ashfall District', photo: '', status: 'inactive', joined: '2023-08-19' }
    ];
    Storage.set(DB_KEYS.MEMBERS, members);
  }

  if (!localStorage.getItem(DB_KEYS.BORROWS)) {
    Storage.set(DB_KEYS.BORROWS, []);
  }

  if (!localStorage.getItem(DB_KEYS.SETTINGS)) {
    Storage.set(DB_KEYS.SETTINGS, {
      libraryName: 'Aetherium Archive',
      logo: '',
      themeColor: '#4DD0E1',
      borrowLimit: 5,
      borrowDays: 14,
      version: '1.0.0'
    });
  }

  if (!localStorage.getItem(DB_KEYS.FAVORITES)) Storage.set(DB_KEYS.FAVORITES, []);
  if (!localStorage.getItem(DB_KEYS.RECENT)) Storage.set(DB_KEYS.RECENT, []);
  if (!localStorage.getItem(DB_KEYS.TRASH)) Storage.set(DB_KEYS.TRASH, []);
}

seedIfEmpty();

/* ---------------- Data accessors ---------------- */

const DB = {
  users: {
    all: () => Storage.get(DB_KEYS.USERS, []),
    save: (list) => Storage.set(DB_KEYS.USERS, list),
    findByUsername: (u) => DB.users.all().find(x => x.username.toLowerCase() === String(u).toLowerCase()),
    add: (user) => { const l = DB.users.all(); l.push(user); DB.users.save(l); return user; }
  },
  books: {
    all: () => Storage.get(DB_KEYS.BOOKS, []),
    save: (list) => Storage.set(DB_KEYS.BOOKS, list),
    find: (id) => DB.books.all().find(b => b.id === id),
    add: (book) => { const l = DB.books.all(); l.unshift(book); DB.books.save(l); return book; },
    update: (id, patch) => { const l = DB.books.all(); const i = l.findIndex(b => b.id === id); if (i > -1) { l[i] = { ...l[i], ...patch }; DB.books.save(l); } return l[i]; },
    remove: (id) => { const l = DB.books.all(); const idx = l.findIndex(b => b.id === id); if (idx > -1) { const [removed] = l.splice(idx, 1); DB.books.save(l); DB.trash.push({ type: 'book', data: removed, removedAt: Date.now() }); } }
  },
  members: {
    all: () => Storage.get(DB_KEYS.MEMBERS, []),
    save: (list) => Storage.set(DB_KEYS.MEMBERS, list),
    find: (id) => DB.members.all().find(m => m.id === id),
    add: (member) => { const l = DB.members.all(); l.unshift(member); DB.members.save(l); return member; },
    update: (id, patch) => { const l = DB.members.all(); const i = l.findIndex(m => m.id === id); if (i > -1) { l[i] = { ...l[i], ...patch }; DB.members.save(l); } return l[i]; },
    remove: (id) => { const l = DB.members.all(); const idx = l.findIndex(m => m.id === id); if (idx > -1) { const [removed] = l.splice(idx, 1); DB.members.save(l); DB.trash.push({ type: 'member', data: removed, removedAt: Date.now() }); } }
  },
  borrows: {
    all: () => Storage.get(DB_KEYS.BORROWS, []),
    save: (list) => Storage.set(DB_KEYS.BORROWS, list),
    add: (rec) => { const l = DB.borrows.all(); l.unshift(rec); DB.borrows.save(l); return rec; },
    update: (id, patch) => { const l = DB.borrows.all(); const i = l.findIndex(b => b.id === id); if (i > -1) { l[i] = { ...l[i], ...patch }; DB.borrows.save(l); } return l[i]; },
    active: () => DB.borrows.all().filter(b => b.status === 'borrowed'),
    overdue: () => DB.borrows.all().filter(b => b.status === 'borrowed' && new Date(b.dueDate) < new Date())
  },
  settings: {
    get: () => Storage.get(DB_KEYS.SETTINGS, {}),
    save: (s) => Storage.set(DB_KEYS.SETTINGS, s)
  },
  favorites: {
    all: () => Storage.get(DB_KEYS.FAVORITES, []),
    toggle: (bookId) => {
      let l = DB.favorites.all();
      if (l.includes(bookId)) l = l.filter(id => id !== bookId); else l.push(bookId);
      Storage.set(DB_KEYS.FAVORITES, l);
      return l;
    }
  },
  recent: {
    all: () => Storage.get(DB_KEYS.RECENT, []),
    push: (bookId) => {
      let l = DB.recent.all().filter(id => id !== bookId);
      l.unshift(bookId);
      l = l.slice(0, 8);
      Storage.set(DB_KEYS.RECENT, l);
    }
  },
  trash: {
    push: (entry) => { const l = Storage.get(DB_KEYS.TRASH, []); l.unshift(entry); Storage.set(DB_KEYS.TRASH, l.slice(0, 20)); },
    all: () => Storage.get(DB_KEYS.TRASH, []),
    pop: () => { const l = Storage.get(DB_KEYS.TRASH, []); const item = l.shift(); Storage.set(DB_KEYS.TRASH, l); return item; }
  },
  exportAll: () => JSON.stringify({
    users: DB.users.all(), books: DB.books.all(), members: DB.members.all(),
    borrows: DB.borrows.all(), settings: DB.settings.get(), exportedAt: new Date().toISOString()
  }, null, 2),
  importAll: (json) => {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    if (data.users) DB.users.save(data.users);
    if (data.books) DB.books.save(data.books);
    if (data.members) DB.members.save(data.members);
    if (data.borrows) DB.borrows.save(data.borrows);
    if (data.settings) DB.settings.save(data.settings);
  },
  resetAll: () => {
    Object.values(DB_KEYS).forEach(k => localStorage.removeItem(k));
    seedIfEmpty();
  }
};
