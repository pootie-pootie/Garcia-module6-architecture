/* ============================================================
   borrow.js — issuing and returning books
   Powers both borrow.html (BorrowPage) and return.html (ReturnPage)
   ============================================================ */

const BorrowPage = {
  selectedMember: null,
  selectedBook: null,

  init() {
    this.user = Auth.requireAuth(['admin', 'librarian', 'student']);
    if (!this.user) return;
    this.settings = DB.settings.get();
    this.bindUI();

    if (this.user.role === 'student') {
      const myMember = DB.members.all().find(m => m.studentId === this.user.studentId) ||
                        DB.members.all().find(m => m.email === this.user.email);
      if (myMember) this.chooseMember(myMember.id);
      document.getElementById('memberSearchWrap').style.display = 'none';
    }

    this.renderAvailableBooks();
    this.setDefaultDueDate();
  },

  bindUI() {
    document.getElementById('memberSearchInput').addEventListener('input', App.debounce((e) => this.searchMembers(e.target.value), 200));
    document.getElementById('bookSearchInput').addEventListener('input', App.debounce((e) => this.renderAvailableBooks(e.target.value), 200));
    document.getElementById('issueForm').addEventListener('submit', (e) => this.handleIssue(e));
  },

  setDefaultDueDate() {
    const days = this.settings.borrowDays || 14;
    const due = new Date();
    due.setDate(due.getDate() + days);
    document.getElementById('dueDateInput').value = due.toISOString().slice(0, 10);
  },

  searchMembers(query) {
    const resultsEl = document.getElementById('memberResults');
    if (!query || query.length < 1) { resultsEl.innerHTML = ''; return; }
    const matches = DB.members.all().filter(m =>
      m.name.toLowerCase().includes(query.toLowerCase()) || m.studentId.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 6);
    resultsEl.innerHTML = matches.map(m => `
      <div class="glass-card hover-lift" style="padding:10px 14px;cursor:pointer;display:flex;align-items:center;gap:10px;margin-bottom:6px;" data-pick-member="${m.id}">
        <div class="user-avatar" style="width:32px;height:32px;font-size:0.75rem;">${m.name.charAt(0)}</div>
        <div><div style="font-size:0.85rem;font-weight:600;">${App.escapeHtml(m.name)}</div><div style="font-size:0.72rem;color:var(--text-dim);">${App.escapeHtml(m.studentId)}</div></div>
      </div>`).join('') || `<p style="color:var(--text-faint);font-size:0.8rem;padding:8px;">No matches.</p>`;
    resultsEl.querySelectorAll('[data-pick-member]').forEach(el => el.addEventListener('click', () => this.chooseMember(el.dataset.pickMember)));
  },

  chooseMember(id) {
    const m = DB.members.find(id);
    if (!m) return;
    this.selectedMember = m;
    document.getElementById('memberResults').innerHTML = '';
    document.getElementById('memberSearchInput').value = '';
    const activeLoans = DB.borrows.all().filter(b => b.memberId === id && b.status === 'borrowed').length;
    const limit = this.settings.borrowLimit || 5;
    document.getElementById('selectedMemberCard').innerHTML = `
      <div class="glass-card" style="padding:16px;display:flex;align-items:center;gap:12px;">
        <div class="user-avatar">${m.name.charAt(0)}</div>
        <div style="flex:1;">
          <div style="font-weight:600;">${App.escapeHtml(m.name)}</div>
          <div style="font-size:0.75rem;color:var(--text-dim);">${App.escapeHtml(m.studentId)} · ${activeLoans}/${limit} books borrowed</div>
        </div>
        <span class="badge ${activeLoans < limit ? 'badge-success' : 'badge-danger'}">${activeLoans < limit ? 'Eligible' : 'Limit Reached'}</span>
      </div>`;
  },

  renderAvailableBooks(query) {
    let books = DB.books.all().filter(b => b.available > 0);
    if (query) books = books.filter(b => b.title.toLowerCase().includes(query.toLowerCase()) || b.author.toLowerCase().includes(query.toLowerCase()));
    books = books.slice(0, 20);
    const grid = document.getElementById('availableBooksGrid');
    if (!books.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-book"></i><h4>No available books</h4></div>`;
      return;
    }
    grid.innerHTML = books.map(b => `
      <div class="glass-card hover-lift" style="padding:12px;cursor:pointer;${this.selectedBook?.id === b.id ? 'box-shadow:0 0 0 2px var(--accent);' : ''}" data-pick-book="${b.id}">
        <div style="display:flex;gap:10px;align-items:center;">
          <div class="book-cover-thumb" style="width:36px;height:50px;">${b.title.charAt(0)}</div>
          <div style="overflow:hidden;">
            <div style="font-size:0.82rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${App.escapeHtml(b.title)}</div>
            <div style="font-size:0.7rem;color:var(--text-dim);">${b.available} copies free</div>
          </div>
        </div>
      </div>`).join('');
    grid.querySelectorAll('[data-pick-book]').forEach(el => el.addEventListener('click', () => this.chooseBook(el.dataset.pickBook)));
  },

  chooseBook(id) {
    this.selectedBook = DB.books.find(id);
    this.renderAvailableBooks(document.getElementById('bookSearchInput').value);
    document.getElementById('selectedBookLabel').innerHTML = this.selectedBook
      ? `<i class="fa-solid fa-check-circle" style="color:var(--success);"></i> Selected: <b>${App.escapeHtml(this.selectedBook.title)}</b>`
      : '';
  },

  async handleIssue(e) {
    e.preventDefault();
    if (!this.selectedMember) { App.toast('Please select a member.', 'error'); return; }
    if (!this.selectedBook) { App.toast('Please select a book.', 'error'); return; }

    const activeLoans = DB.borrows.all().filter(b => b.memberId === this.selectedMember.id && b.status === 'borrowed').length;
    const limit = this.settings.borrowLimit || 5;
    if (activeLoans >= limit) { App.toast(`This member has reached the borrow limit of ${limit}.`, 'error'); return; }
    if (this.selectedBook.available <= 0) { App.toast('This book is no longer available.', 'error'); return; }

    const dueDate = document.getElementById('dueDateInput').value;
    const record = {
      id: Storage.uid('bw'),
      bookId: this.selectedBook.id, bookTitle: this.selectedBook.title,
      memberId: this.selectedMember.id, memberName: this.selectedMember.name,
      borrowDate: new Date().toISOString(), dueDate: new Date(dueDate).toISOString(),
      status: 'borrowed', issuedBy: this.user.name
    };
    DB.borrows.add(record);
    DB.books.update(this.selectedBook.id, { available: this.selectedBook.available - 1 });

    this.showReceipt(record);
    this.selectedBook = null;
    document.getElementById('selectedBookLabel').innerHTML = '';
    this.renderAvailableBooks();
    if (this.user.role !== 'student') this.chooseMember(this.selectedMember.id);
  },

  showReceipt(record) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay show';
    overlay.innerHTML = `
      <div class="modal glass-card">
        <div class="modal-icon"><i class="fa-solid fa-circle-check"></i></div>
        <h3>Book Issued Successfully</h3>
        <p>A digital library receipt has been generated below.</p>
        <div class="glass-card" style="padding:18px;margin-top:18px;text-align:left;font-size:0.82rem;">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:var(--text-dim);">Book</span><b>${App.escapeHtml(record.bookTitle)}</b></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:var(--text-dim);">Borrower</span><b>${App.escapeHtml(record.memberName)}</b></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span style="color:var(--text-dim);">Borrowed</span><b>${App.formatDate(record.borrowDate)}</b></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-dim);">Due Date</span><b style="color:var(--gold);">${App.formatDate(record.dueDate)}</b></div>
        </div>
        <div class="modal-actions"><button class="btn btn-primary" data-close>Done</button></div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.closest('[data-close]')) overlay.remove(); });
  }
};

const ReturnPage = {
  init() {
    this.user = Auth.requireAuth(['admin', 'librarian', 'student']);
    if (!this.user) return;
    this.bindUI();
    this.render();
  },

  bindUI() {
    document.getElementById('returnSearch').addEventListener('input', App.debounce(() => this.render(), 200));
    document.getElementById('returnFilter').addEventListener('change', () => this.render());
  },

  getActive() {
    let list = DB.borrows.active();
    if (this.user.role === 'student') {
      list = list.filter(b => {
        const member = DB.members.find(b.memberId);
        return member && (member.studentId === this.user.studentId || member.email === this.user.email);
      });
    }
    const query = document.getElementById('returnSearch').value.trim().toLowerCase();
    if (query) list = list.filter(b => b.bookTitle.toLowerCase().includes(query) || b.memberName.toLowerCase().includes(query));
    const filter = document.getElementById('returnFilter').value;
    if (filter === 'overdue') list = list.filter(b => new Date(b.dueDate) < new Date());
    if (filter === 'ontime') list = list.filter(b => new Date(b.dueDate) >= new Date());
    return list;
  },

  render() {
    const list = this.getActive();
    const grid = document.getElementById('returnGrid');
    document.getElementById('returnCount').textContent = `${list.length} book${list.length === 1 ? '' : 's'} out on loan`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-champagne-glasses"></i><h4>Nothing to return</h4><p>All caught up around here.</p></div>`;
      return;
    }
    grid.innerHTML = list.map(b => {
      const overdue = new Date(b.dueDate) < new Date();
      const daysLeft = Math.ceil((new Date(b.dueDate) - new Date()) / 86400000);
      return `
      <div class="glass-card hover-lift" style="padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
          <div>
            <div style="font-weight:600;font-size:0.92rem;">${App.escapeHtml(b.bookTitle)}</div>
            <div style="font-size:0.75rem;color:var(--text-dim);">${App.escapeHtml(b.memberName)}</div>
          </div>
          <span class="badge ${overdue ? 'badge-danger' : 'badge-success'}">${overdue ? 'Overdue' : daysLeft + 'd left'}</span>
        </div>
        <div style="font-size:0.75rem;color:var(--text-dim);margin-bottom:14px;">Due ${App.formatDate(b.dueDate)}</div>
        <button class="btn btn-primary btn-sm btn-block" data-return="${b.id}"><i class="fa-solid fa-rotate-left"></i> Mark Returned</button>
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-return]').forEach(el => el.addEventListener('click', () => this.handleReturn(el.dataset.return)));
  },

  handleReturn(borrowId) {
    const record = DB.borrows.all().find(b => b.id === borrowId);
    if (!record) return;
    const book = DB.books.find(record.bookId);
    DB.borrows.update(borrowId, { status: 'returned', returnDate: new Date().toISOString() });
    if (book) DB.books.update(book.id, { available: Math.min(book.copies, book.available + 1) });
    App.toast(`"${record.bookTitle}" marked as returned.`, 'success');
    this.render();
  }
};
