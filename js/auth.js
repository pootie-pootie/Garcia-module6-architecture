/* ============================================================
   auth.js — authentication, sessions, role-based access
   ============================================================ */

const Auth = {
  currentUser() {
    const session = Storage.get(DB_KEYS.SESSION, null);
    if (!session) return null;
    const user = DB.users.all().find(u => u.id === session.userId);
    return user || null;
  },

  login({ username, password, role, remember }) {
    const user = DB.users.findByUsername(username);
    if (!user) return { ok: false, error: 'No account found with that username.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password.' };
    if (role && user.role !== role) return { ok: false, error: `That account is not registered as ${role}.` };

    const session = { userId: user.id, loggedInAt: Date.now(), remember: !!remember };
    Storage.set(DB_KEYS.SESSION, session);
    return { ok: true, user };
  },

  register({ name, username, password, email, role, studentId }) {
    if (DB.users.findByUsername(username)) {
      return { ok: false, error: 'That username is already taken.' };
    }
    const user = {
      id: Storage.uid('u'),
      name, username, password, email,
      role: role || 'student',
      studentId: studentId || '',
      avatar: ''
    };
    DB.users.add(user);

    if (user.role === 'student') {
      DB.members.add({
        id: Storage.uid('m'),
        studentId: studentId || `STU-${Math.floor(1000 + Math.random() * 8999)}`,
        name, course: 'Undeclared', year: '1st Year', email,
        phone: '', address: '', photo: '', status: 'active',
        joined: new Date().toISOString().slice(0, 10)
      });
    }
    return { ok: true, user };
  },

  logout() {
    Storage.remove(DB_KEYS.SESSION);
    window.location.href = 'login.html';
  },

  requireAuth(allowedRoles) {
    const user = Auth.currentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      window.location.href = 'dashboard.html';
      return null;
    }
    return user;
  },

  redirectIfLoggedIn() {
    if (Auth.currentUser()) window.location.href = 'dashboard.html';
  }
};
