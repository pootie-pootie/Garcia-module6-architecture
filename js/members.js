/* ============================================================
   members.js — member registry: CRUD, search, profile view
   ============================================================ */

const MembersPage = {
  state: { search: '', status: 'all', editingId: null },

  init() {
    this.user = Auth.requireAuth(['admin', 'librarian']);
    if (!this.user) return;
    this.bindUI();
    this.render();

    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'add') this.openModal();
  },

  bindUI() {
    document.getElementById('memberSearch').addEventListener('input', App.debounce((e) => {
      this.state.search = e.target.value.trim().toLowerCase();
      this.render();
    }, 200));
    document.getElementById('memberStatusFilter').addEventListener('change', (e) => {
      this.state.status = e.target.value;
      this.render();
    });
    document.getElementById('addMemberBtn').addEventListener('click', () => this.openModal());
    document.getElementById('memberForm').addEventListener('submit', (e) => this.handleSubmit(e));
    document.getElementById('closeMemberModalBtn').addEventListener('click', () => this.closeModal());
    document.getElementById('cancelMemberModalBtn').addEventListener('click', () => this.closeModal());
  },

  getFiltered() {
    let list = DB.members.all();
    const { search, status } = this.state;
    if (search) {
      list = list.filter(m =>
        m.name.toLowerCase().includes(search) ||
        m.studentId.toLowerCase().includes(search) ||
        m.email.toLowerCase().includes(search)
      );
    }
    if (status !== 'all') list = list.filter(m => m.status === status);
    return list;
  },

  render() {
    const list = this.getFiltered();
    const tbody = document.getElementById('memberTableBody');
    document.getElementById('memberCount').textContent = `${list.length} member${list.length === 1 ? '' : 's'}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-user-slash"></i><h4>No members found</h4><p>Try a different search or add a new member.</p></div></td></tr>`;
      return;
    }

    const borrows = DB.borrows.all();
    tbody.innerHTML = list.map(m => {
      const activeBorrows = borrows.filter(b => b.memberId === m.id && b.status === 'borrowed').length;
      return `
      <tr>
        <td><div class="cell-with-thumb">
          <div class="user-avatar" style="width:38px;height:38px;font-size:0.85rem;">${m.name.charAt(0).toUpperCase()}</div>
          <div><div class="cell-title">${App.escapeHtml(m.name)}</div><div class="cell-sub">${App.escapeHtml(m.studentId)}</div></div>
        </div></td>
        <td>${App.escapeHtml(m.course || '\u2014')}</td>
        <td>${App.escapeHtml(m.year || '\u2014')}</td>
        <td>${App.escapeHtml(m.email)}</td>
        <td>${activeBorrows} active</td>
        <td><span class="badge ${m.status === 'active' ? 'badge-success' : 'badge-muted'}">${m.status}</span></td>
        <td>
          <div class="row-actions">
            <button class="icon-btn btn-sm" data-view="${m.id}"><i class="fa-solid fa-eye"></i></button>
            <button class="icon-btn btn-sm" data-edit="${m.id}"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn btn-sm" data-delete="${m.id}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => this.viewProfile(el.dataset.view)));
    tbody.querySelectorAll('[data-edit]').forEach(el => el.addEventListener('click', () => this.openModal(el.dataset.edit)));
    tbody.querySelectorAll('[data-delete]').forEach(el => el.addEventListener('click', () => this.deleteMember(el.dataset.delete)));
  },

  viewProfile(id) {
    const m = DB.members.find(id);
    if (!m) return;
    const history = DB.borrows.all().filter(b => b.memberId === id);
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay show';
    overlay.innerHTML = `
      <div class="modal glass-card modal-form">
        <div class="modal-close" data-close><i class="fa-solid fa-xmark"></i></div>
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
          <div class="user-avatar" style="width:60px;height:60px;font-size:1.3rem;">${m.name.charAt(0).toUpperCase()}</div>
          <div>
            <h3>${App.escapeHtml(m.name)}</h3>
            <p style="color:var(--text-dim);font-size:0.82rem;">${App.escapeHtml(m.studentId)} · ${App.escapeHtml(m.course || '\u2014')}</p>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.82rem;margin-bottom:18px;">
          <div><span style="color:var(--text-dim);">Email</span><br>${App.escapeHtml(m.email)}</div>
          <div><span style="color:var(--text-dim);">Phone</span><br>${App.escapeHtml(m.phone || '\u2014')}</div>
          <div><span style="color:var(--text-dim);">Joined</span><br>${App.formatDate(m.joined)}</div>
          <div><span style="color:var(--text-dim);">Status</span><br><span class="badge ${m.status === 'active' ? 'badge-success' : 'badge-muted'}">${m.status}</span></div>
        </div>
        <h4 style="font-size:0.85rem;margin-bottom:10px;color:var(--text-dim);">Borrow History (${history.length})</h4>
        <div style="max-height:200px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          ${history.length ? history.map(h => `
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;padding:8px 10px;background:rgba(255,255,255,0.03);border-radius:8px;">
              <span>${App.escapeHtml(h.bookTitle)}</span>
              <span class="badge ${h.status === 'returned' ? 'badge-success' : 'badge-warning'}">${h.status}</span>
            </div>`).join('') : '<p style="color:var(--text-faint);font-size:0.8rem;">No borrow history yet.</p>'}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.closest('[data-close]')) overlay.remove(); });
  },

  openModal(id) {
    this.state.editingId = id || null;
    const form = document.getElementById('memberForm');
    form.reset();
    document.getElementById('memberModalTitle').textContent = id ? 'Edit Member' : 'Add New Member';
    if (id) {
      const m = DB.members.find(id);
      if (!m) return;
      form.name.value = m.name; form.studentId.value = m.studentId; form.course.value = m.course || '';
      form.year.value = m.year || ''; form.email.value = m.email; form.phone.value = m.phone || '';
      form.address.value = m.address || ''; form.status.value = m.status;
    }
    document.getElementById('memberModal').classList.add('show');
  },

  closeModal() {
    document.getElementById('memberModal').classList.remove('show');
    this.state.editingId = null;
    history.replaceState(null, '', 'members.html');
  },

  handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      name: form.name.value.trim(), studentId: form.studentId.value.trim(),
      course: form.course.value.trim(), year: form.year.value.trim(),
      email: form.email.value.trim(), phone: form.phone.value.trim(),
      address: form.address.value.trim(), status: form.status.value
    };
    if (!data.name || !data.studentId || !data.email) {
      App.toast('Please fill in name, student ID, and email.', 'error');
      return;
    }
    if (this.state.editingId) {
      DB.members.update(this.state.editingId, data);
      App.toast('Member updated.', 'success');
    } else {
      DB.members.add({ id: Storage.uid('m'), ...data, photo: '', joined: new Date().toISOString().slice(0, 10) });
      App.toast('Member registered.', 'success');
    }
    this.closeModal();
    this.render();
  },

  async deleteMember(id) {
    const m = DB.members.find(id);
    const confirmed = await App.confirmDialog({
      title: 'Remove this member?',
      message: `"${m.name}" will be removed from the registry.`,
      confirmText: 'Delete', danger: true
    });
    if (!confirmed) return;
    DB.members.remove(id);
    this.render();
    App.toast('Member removed.', 'warning');
  }
};

document.addEventListener('DOMContentLoaded', () => MembersPage.init());
