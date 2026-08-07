/* ============================================================
   books.js — book catalog: CRUD, search, filter, sort, paging
   ============================================================ */

const BooksPage = {
  state: { search: '', genre: 'all', status: 'all', sort: 'newest', page: 1, perPage: 8, editingId: null },

  init() {
    this.user = Auth.requireAuth(['admin', 'librarian', 'student']);
    if (!this.user) return;
    this.bindUI();
    this.populateGenreFilter();
    this.render();

    const params = new URLSearchParams(window.location.search);
    if (params.get('action') === 'add') this.openModal();
  },

  canEdit() { return ['admin', 'librarian'].includes(this.user.role); },

  bindUI() {
    document.getElementById('searchInput').addEventListener('input', App.debounce((e) => {
      this.state.search = e.target.value.trim().toLowerCase();
      this.state.page = 1;
      this.render();
    }, 200));

    document.getElementById('genreFilter').addEventListener('change', (e) => {
      this.state.genre = e.target.value; this.state.page = 1; this.render();
    });
    document.getElementById('statusFilter').addEventListener('change', (e) => {
      this.state.status = e.target.value; this.state.page = 1; this.render();
    });
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      this.state.sort = e.target.value; this.render();
    });

    const addBtn = document.getElementById('addBookBtn');
    if (addBtn) addBtn.addEventListener('click', () => this.openModal());

    document.getElementById('bookForm').addEventListener('submit', (e) => this.handleSubmit(e));
    document.getElementById('closeModalBtn').addEventListener('click', () => this.closeModal());
    document.getElementById('cancelModalBtn').addEventListener('click', () => this.closeModal());

    const exportBtn = document.getElementById('exportBooksBtn');
    if (exportBtn) exportBtn.addEventListener('click', () => {
      App.downloadJSON('books-export.json', JSON.stringify(DB.books.all(), null, 2));
      App.toast('Books exported as JSON.', 'success');
    });

    const importInput = document.getElementById('importBooksInput');
    if (importInput) importInput.addEventListener('change', (e) => this.handleImport(e));

    document.getElementById('viewToggleGrid').addEventListener('click', () => this.setView('grid'));
    document.getElementById('viewToggleTable').addEventListener('click', () => this.setView('table'));
    this.view = localStorage.getItem('aa_books_view') || 'grid';
    this.setView(this.view, true);
  },

  setView(view, silent) {
    this.view = view;
    localStorage.setItem('aa_books_view', view);
    document.getElementById('viewToggleGrid').classList.toggle('active', view === 'grid');
    document.getElementById('viewToggleTable').classList.toggle('active', view === 'table');
    document.getElementById('bookGridView').style.display = view === 'grid' ? 'grid' : 'none';
    document.getElementById('bookTableView').style.display = view === 'table' ? 'block' : 'none';
    if (!silent) this.render();
  },

  populateGenreFilter() {
    const genres = [...new Set(DB.books.all().map(b => b.genre))].sort();
    const sel = document.getElementById('genreFilter');
    genres.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g; opt.textContent = g;
      sel.appendChild(opt);
    });
  },

  getFiltered() {
    let list = DB.books.all();
    const { search, genre, status, sort } = this.state;
    if (search) {
      list = list.filter(b =>
        b.title.toLowerCase().includes(search) ||
        b.author.toLowerCase().includes(search) ||
        b.isbn.toLowerCase().includes(search)
      );
    }
    if (genre !== 'all') list = list.filter(b => b.genre === genre);
    if (status === 'available') list = list.filter(b => b.available > 0);
    if (status === 'unavailable') list = list.filter(b => b.available <= 0);

    switch (sort) {
      case 'newest': list = [...list].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt)); break;
      case 'oldest': list = [...list].sort((a, b) => new Date(a.addedAt) - new Date(b.addedAt)); break;
      case 'title-asc': list = [...list].sort((a, b) => a.title.localeCompare(b.title)); break;
      case 'title-desc': list = [...list].sort((a, b) => b.title.localeCompare(a.title)); break;
      case 'year-desc': list = [...list].sort((a, b) => b.year - a.year); break;
    }
    return list;
  },

  render() {
    const filtered = this.getFiltered();
    const { page, perPage } = this.state;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    this.state.page = Math.min(page, totalPages);
    const start = (this.state.page - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);

    document.getElementById('resultsCount').textContent = `${filtered.length} book${filtered.length === 1 ? '' : 's'} found`;

    this.renderGrid(pageItems);
    this.renderTable(pageItems);
    this.renderPagination(totalPages);
    App.initUserBadge();
  },

  renderGrid(items) {
    const grid = document.getElementById('bookGridView');
    if (!items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-book-open"></i><h4>No books found</h4><p>Try adjusting your search or filters.</p></div>`;
      return;
    }
    const favorites = DB.favorites.all();
    grid.innerHTML = items.map(b => {
      const isFav = favorites.includes(b.id);
      return `
      <div class="glass-card book-card hover-lift">
        <div class="cover">
          ${b.cover ? `<img src="${b.cover}" alt="${App.escapeHtml(b.title)}">` : `<div class="cover-title">${App.escapeHtml(b.title)}</div>`}
          <div class="fav-btn ${isFav ? 'active' : ''}" data-fav="${b.id}"><i class="fa-solid fa-heart"></i></div>
        </div>
        <h4>${App.escapeHtml(b.title)}</h4>
        <div class="author">by ${App.escapeHtml(b.author)}</div>
        <div class="meta-row">
          <span class="badge ${b.available > 0 ? 'badge-success' : 'badge-danger'}">${b.available > 0 ? b.available + ' available' : 'unavailable'}</span>
          <div class="actions">
            <button class="icon-btn btn-sm" data-preview="${b.id}" title="Preview"><i class="fa-solid fa-eye"></i></button>
            ${this.canEdit() ? `<button class="icon-btn btn-sm" data-edit="${b.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-preview]').forEach(el => el.addEventListener('click', () => this.preview(el.dataset.preview)));
    grid.querySelectorAll('[data-edit]').forEach(el => el.addEventListener('click', () => this.openModal(el.dataset.edit)));
    grid.querySelectorAll('[data-fav]').forEach(el => el.addEventListener('click', () => {
      DB.favorites.toggle(el.dataset.fav);
      this.render();
    }));
  },

  renderTable(items) {
    const tbody = document.getElementById('bookTableBody');
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-book-open"></i><h4>No books found</h4></div></td></tr>`;
      return;
    }
    tbody.innerHTML = items.map(b => `
      <tr>
        <td><div class="cell-with-thumb"><div class="book-cover-thumb">${b.cover ? `<img src="${b.cover}">` : b.title.charAt(0)}</div>
          <div><div class="cell-title">${App.escapeHtml(b.title)}</div><div class="cell-sub">${App.escapeHtml(b.isbn)}</div></div></div></td>
        <td>${App.escapeHtml(b.author)}</td>
        <td>${App.escapeHtml(b.genre)}</td>
        <td>${b.year}</td>
        <td>${b.copies}</td>
        <td><span class="badge ${b.available > 0 ? 'badge-success' : 'badge-danger'}">${b.available > 0 ? b.available + ' free' : 'none'}</span></td>
        <td>
          <div class="row-actions">
            <button class="icon-btn btn-sm" data-preview="${b.id}"><i class="fa-solid fa-eye"></i></button>
            ${this.canEdit() ? `
            <button class="icon-btn btn-sm" data-edit="${b.id}"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn btn-sm" data-delete="${b.id}"><i class="fa-solid fa-trash"></i></button>` : ''}
          </div>
        </td>
      </tr>`).join('');

    tbody.querySelectorAll('[data-preview]').forEach(el => el.addEventListener('click', () => this.preview(el.dataset.preview)));
    tbody.querySelectorAll('[data-edit]').forEach(el => el.addEventListener('click', () => this.openModal(el.dataset.edit)));
    tbody.querySelectorAll('[data-delete]').forEach(el => el.addEventListener('click', () => this.deleteBook(el.dataset.delete)));
  },

  renderPagination(totalPages) {
    const el = document.getElementById('pagination');
    if (totalPages <= 1) { el.innerHTML = ''; return; }
    let html = `<button ${this.state.page === 1 ? 'disabled' : ''} data-page-btn="${this.state.page - 1}"><i class="fa-solid fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="${i === this.state.page ? 'active' : ''}" data-page-btn="${i}">${i}</button>`;
    }
    html += `<button ${this.state.page === totalPages ? 'disabled' : ''} data-page-btn="${this.state.page + 1}"><i class="fa-solid fa-chevron-right"></i></button>`;
    el.innerHTML = html;
    el.querySelectorAll('[data-page-btn]').forEach(btn => btn.addEventListener('click', () => {
      this.state.page = Number(btn.dataset.pageBtn);
      this.render();
      document.getElementById('pageContent').scrollIntoView({ behavior: 'smooth' });
    }));
  },

  preview(id) {
    const b = DB.books.find(id);
    if (!b) return;
    DB.recent.push(id);
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay show';
    overlay.innerHTML = `
      <div class="modal glass-card modal-form">
        <div class="modal-close" data-close><i class="fa-solid fa-xmark"></i></div>
        <div style="display:flex;gap:20px;flex-wrap:wrap;">
          <div class="cover" style="width:140px;height:200px;border-radius:14px;flex-shrink:0;">
            ${b.cover ? `<img src="${b.cover}" style="width:100%;height:100%;object-fit:cover;border-radius:14px;">` : `<div class="cover-title" style="display:flex;align-items:center;justify-content:center;height:100%;">${App.escapeHtml(b.title)}</div>`}
          </div>
          <div style="flex:1;min-width:200px;text-align:left;">
            <h3 style="margin-bottom:6px;">${App.escapeHtml(b.title)}</h3>
            <p style="color:var(--text-dim);margin-bottom:14px;">by ${App.escapeHtml(b.author)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
              <span class="badge badge-info">${App.escapeHtml(b.genre)}</span>
              <span class="badge badge-muted">${b.year}</span>
              <span class="badge ${b.available > 0 ? 'badge-success' : 'badge-danger'}">${b.available}/${b.copies} available</span>
            </div>
            <p style="font-size:0.85rem;line-height:1.7;color:var(--text-dim);">${App.escapeHtml(b.description || 'No description available.')}</p>
            <p style="font-size:0.75rem;color:var(--text-faint);margin-top:14px;">ISBN ${App.escapeHtml(b.isbn)} · ${App.escapeHtml(b.publisher)}</p>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-close]')) { overlay.remove(); }
    });
  },

  openModal(id) {
    this.state.editingId = id || null;
    const form = document.getElementById('bookForm');
    form.reset();
    document.getElementById('modalTitle').textContent = id ? 'Edit Book' : 'Add New Book';
    if (id) {
      const b = DB.books.find(id);
      if (!b) return;
      form.title.value = b.title; form.author.value = b.author; form.publisher.value = b.publisher;
      form.year.value = b.year; form.genre.value = b.genre; form.isbn.value = b.isbn;
      form.copies.value = b.copies; form.description.value = b.description; form.cover.value = b.cover || '';
    }
    document.getElementById('bookModal').classList.add('show');
  },

  closeModal() {
    document.getElementById('bookModal').classList.remove('show');
    this.state.editingId = null;
    history.replaceState(null, '', 'books.html');
  },

  handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      title: form.title.value.trim(),
      author: form.author.value.trim(),
      publisher: form.publisher.value.trim(),
      year: Number(form.year.value),
      genre: form.genre.value.trim(),
      isbn: form.isbn.value.trim(),
      copies: Number(form.copies.value),
      description: form.description.value.trim(),
      cover: form.cover.value.trim()
    };
    if (!data.title || !data.author || !data.copies) {
      App.toast('Please fill in title, author, and copies.', 'error');
      return;
    }

    if (this.state.editingId) {
      const existing = DB.books.find(this.state.editingId);
      const borrowedCount = existing.copies - existing.available;
      const newAvailable = Math.max(0, data.copies - borrowedCount);
      DB.books.update(this.state.editingId, { ...data, available: newAvailable });
      App.toast('Book updated successfully.', 'success');
    } else {
      DB.books.add({
        id: Storage.uid('bk'), ...data, available: data.copies, status: 'active',
        addedAt: new Date().toISOString()
      });
      App.toast('Book added to the archive.', 'success');
    }
    this.closeModal();
    this.populateGenreFilter();
    this.render();
  },

  async deleteBook(id) {
    const book = DB.books.find(id);
    const confirmed = await App.confirmDialog({
      title: 'Remove this tome?',
      message: `"${book.title}" will be removed from the catalog. You can undo this immediately after.`,
      confirmText: 'Delete', danger: true
    });
    if (!confirmed) return;
    DB.books.remove(id);
    this.render();
    App.toast('Book deleted.', 'warning');
    this.showUndoToast();
  },

  showUndoToast() {
    let container = document.querySelector('.toast-container');
    if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
    const el = document.createElement('div');
    el.className = 'toast toast-info';
    el.innerHTML = `<i class="fa-solid fa-rotate-left"></i><span>Book removed.</span> <a href="#" style="color:var(--accent);font-weight:700;margin-left:6px;" id="undoLink">Undo</a>`;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    el.querySelector('#undoLink').addEventListener('click', (e) => {
      e.preventDefault();
      const item = DB.trash.pop();
      if (item && item.type === 'book') {
        const l = DB.books.all(); l.unshift(item.data); DB.books.save(l);
        this.render();
        App.toast('Book restored.', 'success');
      }
      el.remove();
    });
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 5000);
  },

  handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!Array.isArray(imported)) throw new Error('Invalid format');
        const existing = DB.books.all();
        const merged = [...imported.map(b => ({ ...b, id: b.id || Storage.uid('bk') })), ...existing];
        DB.books.save(merged);
        this.populateGenreFilter();
        this.render();
        App.toast(`Imported ${imported.length} books.`, 'success');
      } catch (err) {
        App.toast('Invalid JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }
};

document.addEventListener('DOMContentLoaded', () => BooksPage.init());
