/* ============================================================
   history.js — borrow/return logs with search, filter, export
   ============================================================ */

const HistoryPage = {
  state: { search: '', status: 'all' },

  init() {
    this.user = Auth.requireAuth(['admin', 'librarian', 'student']);
    if (!this.user) return;
    this.bindUI();
    this.render();
  },

  bindUI() {
    document.getElementById('historySearch').addEventListener('input', App.debounce((e) => {
      this.state.search = e.target.value.trim().toLowerCase();
      this.render();
    }, 200));
    document.getElementById('historyStatusFilter').addEventListener('change', (e) => {
      this.state.status = e.target.value;
      this.render();
    });
    document.getElementById('exportHistoryBtn').addEventListener('click', () => {
      App.downloadJSON('borrow-history.json', JSON.stringify(this.getFiltered(), null, 2));
      App.toast('History exported.', 'success');
    });
  },

  getFiltered() {
    let list = DB.borrows.all();
    if (this.user.role === 'student') {
      list = list.filter(b => {
        const m = DB.members.find(b.memberId);
        return m && (m.studentId === this.user.studentId || m.email === this.user.email);
      });
    }
    const { search, status } = this.state;
    if (search) list = list.filter(b => b.bookTitle.toLowerCase().includes(search) || b.memberName.toLowerCase().includes(search));
    if (status === 'borrowed') list = list.filter(b => b.status === 'borrowed' && new Date(b.dueDate) >= new Date());
    if (status === 'returned') list = list.filter(b => b.status === 'returned');
    if (status === 'overdue') list = list.filter(b => b.status === 'borrowed' && new Date(b.dueDate) < new Date());
    return list;
  },

  render() {
    const list = this.getFiltered();
    document.getElementById('historyCount').textContent = `${list.length} record${list.length === 1 ? '' : 's'}`;
    const timeline = document.getElementById('historyTimeline');

    if (!list.length) {
      timeline.innerHTML = `<div class="empty-state"><i class="fa-solid fa-clock-rotate-left"></i><h4>No records found</h4><p>Circulation history will appear here.</p></div>`;
      return;
    }

    timeline.innerHTML = list.map(b => {
      const overdue = b.status === 'borrowed' && new Date(b.dueDate) < new Date();
      const cls = b.status === 'returned' ? '' : (overdue ? 'danger' : 'gold');
      const icon = b.status === 'returned' ? 'fa-check' : (overdue ? 'fa-exclamation' : 'fa-clock');
      const badge = b.status === 'returned' ? 'badge-success' : (overdue ? 'badge-danger' : 'badge-warning');
      const badgeText = b.status === 'returned' ? 'Returned' : (overdue ? 'Overdue' : 'Borrowed');
      return `
      <div class="glass-card hover-lift" style="padding:16px 18px;margin-bottom:12px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
        <div class="timeline-dot" style="position:static;border-color:${overdue ? 'var(--danger)' : b.status === 'returned' ? 'var(--success)' : 'var(--gold)'};color:${overdue ? 'var(--danger)' : b.status === 'returned' ? 'var(--success)' : 'var(--gold)'};"><i class="fa-solid ${icon}"></i></div>
        <div style="flex:1;min-width:180px;">
          <div style="font-weight:600;font-size:0.9rem;">${App.escapeHtml(b.bookTitle)}</div>
          <div style="font-size:0.76rem;color:var(--text-dim);">${App.escapeHtml(b.memberName)} · Borrowed ${App.formatDate(b.borrowDate)}</div>
        </div>
        <div style="font-size:0.76rem;color:var(--text-dim);min-width:130px;">Due ${App.formatDate(b.dueDate)}</div>
        ${b.returnDate ? `<div style="font-size:0.76rem;color:var(--text-dim);min-width:130px;">Returned ${App.formatDate(b.returnDate)}</div>` : '<div></div>'}
        <span class="badge ${badge}">${badgeText}</span>
      </div>`;
    }).join('');
  }
};

document.addEventListener('DOMContentLoaded', () => HistoryPage.init());
