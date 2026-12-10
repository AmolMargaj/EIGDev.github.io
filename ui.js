(() => {
  'use strict';

  const STORAGE_KEY = 'ledgerly.html.v1';
  const page = document.body.dataset.page;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = amount => currency.format(amount);
  const sum = amounts => amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
  const dateLabel = (date, options = { day: '2-digit', month: 'short', year: 'numeric' }) => new Date(date + 'T12:00:00').toLocaleDateString('en-IN', options);
  const validDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= '1900-01-01' && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;

  const groups = [
    { id: '1001', name: 'Cash' }, { id: '1002', name: 'Accounts' }, { id: '1003', name: 'Card' },
    { id: '1004', name: 'Debit Card' }, { id: '1005', name: 'Saving' }, { id: '1006', name: 'Investments' },
    { id: '1007', name: 'Loan' }, { id: '1008', name: 'Insurance' }, { id: '1009', name: 'Other' }
  ];
  const accounts = [
    { id: '2001', name: 'Hand Cash', group: '1001', description: 'Cash account', icon: 'wallet', color: 'green' },
    { id: '2002', name: 'SBI Account', group: '1002', description: 'Bank account', icon: 'bank', color: 'blue' },
    { id: '2003', name: 'Axis Account', group: '1002', description: 'Bank account', icon: 'bank', color: 'purple' },
    { id: '2004', name: 'HDFC Credit Card', group: '1003', description: 'Credit card', icon: 'card', color: 'orange' },
    { id: '2005', name: 'SBI Debit Card', group: '1004', description: 'Debit card', icon: 'card', color: 'blue' }
  ];
  const categories = {
    income: [
      { id: '3001', name: 'Cash', description: 'Cash received', children: [{ id: '4001', name: 'Home Cash' }, { id: '4002', name: 'Other Cash' }] },
      { id: '3002', name: 'Salary', description: 'Employment income', children: [{ id: '4003', name: 'Salary' }] },
      { id: '3003', name: 'Free Jobs', description: 'Freelance income', children: [{ id: '4004', name: 'Freelance Work' }] }
    ],
    expense: [
      { id: '5001', name: 'Transport', description: 'Travel & commuting', children: [{ id: '6001', name: 'Auto' }, { id: '6002', name: 'Bus' }, { id: '6003', name: 'Train' }] },
      { id: '5002', name: 'Food', description: 'Meals & refreshments', children: [{ id: '6004', name: 'Lunch' }, { id: '6005', name: 'Dinner' }, { id: '6006', name: 'Breakfast' }] },
      { id: '5003', name: 'Miscellaneous', description: 'Other expenses', children: [{ id: '6007', name: 'Other' }] }
    ]
  };
  const sampleRecords = [
    { id: 'sample-1', date: '2024-07-01', time: '14:25', type: 'income', account: '2001', category: '3001', subcategory: '4001', amount: 5000, note: 'Cash received' },
    { id: 'sample-2', date: '2024-07-01', time: '14:30', type: 'income', account: '2003', category: '3003', subcategory: '4004', amount: 1000, note: 'Freelance payment' },
    { id: 'sample-3', date: '2024-07-01', time: '14:25', type: 'expense', account: '2001', category: '5001', subcategory: '6002', amount: 500, note: 'Daily commute' },
    { id: 'sample-4', date: '2024-07-01', time: '14:30', type: 'expense', account: '2003', category: '5002', subcategory: '6004', amount: 1250, note: 'Lunch & refreshments' }
  ];
  const paths = {
    grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M14 14h7v7h-7z'],
    exchange: ['M4 7h15l-4-4', 'M20 17H5l4 4', 'M19 7l-4 4', 'M5 17l4-4'],
    wallet: ['M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v11H5a3 3 0 0 1-3-3V6', 'M20 12h-5v4h5'],
    layers: ['m12 3 10 5-10 5L2 8z', 'm2 12 10 5 10-5', 'm2 16 10 5 10-5'],
    chart: ['M4 3v18h17', 'M8 16v-5', 'M13 16V7', 'M18 16V4'],
    arrowDown: ['M17 7 7 17', 'M7 7v10h10'],
    arrowUp: ['M7 17 17 7', 'M7 7h10v10'],
    plus: ['M12 5v14', 'M5 12h14'],
    chevron: ['m9 5 7 7-7 7'],
    search: ['M21 21l-5-5', 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'],
    download: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 16v5h16v-5'],
    calendar: ['M4 5h16v16H4z', 'M16 3v4', 'M8 3v4', 'M4 11h16'],
    bank: ['m3 8 9-5 9 5z', 'M5 10v8', 'M12 10v8', 'M19 10v8', 'M3 21h18'],
    card: ['M3 5h18v14H3z', 'M3 10h18', 'M6 15h4'],
    check: ['m5 12 4 4L19 6'],
    clock: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'M12 6v6l4 2'],
    close: ['m6 6 12 12', 'M6 18 18 6'],
    menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
    leaf: ['M20 3C8 2 2 10 6 17s16 1 14-14Z', 'M4 21 15 10'],
    info: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'M12 11v6', 'M12 7v.1']
  };
  const icon = name => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(paths[name] || paths.wallet).map(path => `<path d="${path}"></path>`).join('')}</svg>`;
  const accountFor = record => accounts.find(account => account.id === record.account);
  const categoryFor = record => categories[record.type].find(category => category.id === record.category);
  const subcategoryFor = record => categoryFor(record).children.find(subcategory => subcategory.id === record.subcategory);
  const groupFor = account => groups.find(group => group.id === account.group);

  function validRecord(record) {
    return record && typeof record.id === 'string' && validDate(record.date) &&
      typeof record.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(record.time) &&
      Object.hasOwn(categories, record.type) && !!accountFor(record) &&
      categories[record.type].some(category => category.id === record.category && category.children.some(child => child.id === record.subcategory)) &&
      Number.isFinite(record.amount) && record.amount > 0 && record.amount <= 999999999 &&
      typeof record.note === 'string' && record.note.length <= 160;
  }
  let storageMessage = '';
  function readState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { records: sampleRecords.slice(), date: '2024-07-01' };
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.records) || !saved.records.every(validRecord) || !validDate(saved.date) || new Set(saved.records.map(record => record.id)).size !== saved.records.length) throw new Error('Invalid saved data');
      return saved;
    } catch {
      storageMessage = 'Saved browser data could not be loaded. Sample entries are shown; changes may not persist. Export a CSV to keep a copy.';
      return { records: sampleRecords.slice(), date: '2024-07-01' };
    }
  }
  let state = readState();
  let filter = 'all';
  let query = '';
  let allDates = false;
  let toastTimer;
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageMessage = '';
    } catch {
      storageMessage = 'Browser storage is unavailable or full. Changes last only on this page; export a CSV before leaving.';
    }
    renderStorageWarning();
  }
  function renderStorageWarning() {
    $('#storage-warning').hidden = !storageMessage;
    $('#storage-warning').textContent = storageMessage;
  }
  function totalsFor(date) {
    const today = state.records.filter(record => record.date === date);
    const income = sum(today.filter(record => record.type === 'income').map(record => record.amount));
    const expense = sum(today.filter(record => record.type === 'expense').map(record => record.amount));
    const opening = sum(state.records.filter(record => record.date < date).map(record => record.type === 'income' ? record.amount : -record.amount));
    return { today, income, expense, opening, closing: sum([opening, income, -expense]) };
  }
  function accountBalance(id) {
    return sum(state.records.filter(record => record.account === id && record.date <= state.date).map(record => record.type === 'income' ? record.amount : -record.amount));
  }
  function filteredRecords() {
    return state.records.filter(record => (allDates || record.date === state.date) &&
      (filter === 'all' || record.type === filter) &&
      [record.note, accountFor(record).name, record.account, categoryFor(record).name, subcategoryFor(record).name].some(value => value.toLowerCase().includes(query)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }
  function emptyRow(columns) {
    return `<tr><td colspan="${columns}"><div class="empty-state">${icon('exchange')}<strong>No transactions found</strong><p>Try a different date or filter, or add a new transaction.</p></div></td></tr>`;
  }
  function balanceRows(dates) {
    return dates.map(date => {
      const totals = totalsFor(date);
      return `<tr><td>${dateLabel(date)}</td><td class="number">${money(totals.opening)}</td><td class="number positive">${money(totals.income)}</td><td class="number">${money(totals.expense)}</td><td class="number closing-cell">${money(totals.closing)}</td></tr>`;
    }).join('');
  }

  function renderShell() {
    const navigation = [
      { id: 'overview', name: 'Overview', url: '/index.html', icon: 'grid' },
      { id: 'transactions', name: 'Transactions', url: '/transactions.html', icon: 'exchange' },
      { id: 'accounts', name: 'Accounts', url: '/accounts.html', icon: 'wallet' },
      { id: 'categories', name: 'Categories', url: '/categories.html', icon: 'layers' },
      { id: 'reports', name: 'Reports', url: '/reports.html', icon: 'chart' }
    ];
    $('#sidebar').innerHTML = `
      <a class="brand" href="/index.html" aria-label="Ledgerly overview"><span class="brand-mark"><i></i><i></i><i></i></span>ledgerly<span class="brand-period">.</span></a>
      <div class="workspace-card"><span class="workspace-avatar">P</span><div><strong>Personal workspace</strong><small>Income &amp; expenses</small></div><span class="workspace-dot"></span></div>
      <span class="nav-caption">WORKSPACE</span>
      <nav aria-label="Main navigation">${navigation.map(item => `<a href="${item.url}" class="nav-item ${item.id === page ? 'active' : ''}" ${item.id === page ? 'aria-current="page"' : ''}>${icon(item.icon)}${item.name}${item.id === 'transactions' ? '<span id="nav-count" class="nav-count"></span>' : ''}</a>`).join('')}</nav>
      <div class="sidebar-bottom"><div class="sidebar-tip"><span class="tip-icon">${icon('leaf')}</span><h3>Good habits. Clear books.</h3><p>A few minutes each day can make all the difference.</p></div><div class="sidebar-status"><span class="status-dot"></span>Personal finance, simplified</div></div>`;
    $('#topbar').innerHTML = `<div class="breadcrumb"><button id="menu-toggle" class="button icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded="false" aria-controls="sidebar">${icon('menu')}</button><span>Workspace</span>${icon('chevron')}<strong>${navigation.find(item => item.id === page).name}</strong></div><div class="topbar-right"><span class="local-indicator"><span class="status-dot"></span>Local workspace</span><span class="topbar-divider"></span><span class="profile-avatar" title="Personal workspace">AM</span></div>`;
    $('#page-footer').innerHTML = `<span class="inline-icon">${icon('info')}Based on your spreadsheet · Unclear entries use sample data.</span><span>INR (?) · Stored in this browser</span>`;
    const backdrop = document.createElement('button');
    backdrop.className = 'sidebar-backdrop';
    backdrop.setAttribute('aria-label', 'Close navigation');
    document.body.appendChild(backdrop);
    function closeMenu() {
      $('#sidebar').classList.remove('is-open');
      backdrop.classList.remove('is-open');
      $('#menu-toggle').setAttribute('aria-expanded', 'false');
    }
    $('#menu-toggle').addEventListener('click', () => {
      const open = $('#sidebar').classList.toggle('is-open');
      backdrop.classList.toggle('is-open', open);
      $('#menu-toggle').setAttribute('aria-expanded', String(open));
    });
    backdrop.addEventListener('click', closeMenu);
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('#sidebar').classList.contains('is-open')) { closeMenu(); $('#menu-toggle').focus(); } });
  }
  function renderOverview() {
    const totals = totalsFor(state.date);
    $$('[data-total]').forEach(element => { element.textContent = money(totals[element.dataset.total]); });
    $('#overview-date').textContent = dateLabel(state.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#income-count').textContent = totals.today.filter(record => record.type === 'income').length + ' income transactions';
    $('#expense-count').textContent = totals.today.filter(record => record.type === 'expense').length + ' expense transactions';
    const records = filteredRecords();
    $('#recent-transactions').innerHTML = records.slice(0, 5).map(record => {
      const account = accountFor(record);
      return `<tr><td><div class="transaction-name"><span class="transaction-icon ${record.type}">${icon(record.type === 'income' ? 'arrowDown' : 'arrowUp')}</span><div><strong>${escapeHtml(record.note || categoryFor(record).name)}</strong><small>${escapeHtml(categoryFor(record).name)} · ${escapeHtml(subcategoryFor(record).name)}</small></div></div></td><td><span class="account-cell"><i class="account-dot ${account.color}"></i>${escapeHtml(account.name)}</span></td><td class="date-cell">${dateLabel(record.date, { day: '2-digit', month: 'short' })}<small>${record.time}</small></td><td class="amount ${record.type === 'income' ? 'positive' : ''}">${record.type === 'income' ? '+' : '?'}${money(record.amount)}</td><td><span class="badge ${record.type}">${record.type === 'income' ? 'Income' : 'Expense'}</span></td></tr>`;
    }).join('') || emptyRow(5);
    $('#transaction-count').textContent = `Showing ${Math.min(records.length, 5)} of ${records.length} transactions`;
    const colors = ['#e1a777', '#39836d', '#a8b7ae'];
    const parts = categories.expense.map((category, index) => ({ name: category.name, color: colors[index], amount: sum(totals.today.filter(record => record.type === 'expense' && record.category === category.id).map(record => record.amount)) }));
    let offset = 0;
    const stops = parts.map(part => { const start = offset; offset += totals.expense ? part.amount / totals.expense * 100 : 0; return `${part.color} ${start}% ${offset}%`; });
    $('#expense-donut').style.background = totals.expense ? `conic-gradient(${stops.join(',')})` : '#edf1ee';
    $('#expense-donut').setAttribute('aria-label', 'Expenses: ' + parts.map(part => part.name + ' ' + money(part.amount)).join(', '));
    $('#category-count').textContent = parts.filter(part => part.amount > 0).length + ' categories';
    $('#expense-legend').innerHTML = parts.map(part => `<div class="legend-row"><span class="legend-label"><i style="background:${part.color}"></i>${part.name}</span><strong>${money(part.amount)}</strong><span class="legend-percent">${totals.expense ? Math.round(part.amount / totals.expense * 100) : 0}%</span></div>`).join('');
    $('#account-preview').innerHTML = accounts.slice(0, 3).map(account => {
      const balance = accountBalance(account.id);
      return `<article class="account-preview"><div class="account-preview-top"><span class="account-icon ${account.color}">${icon(account.icon)}</span><span>${groupFor(account).name}</span></div><h3>${account.name}</h3><strong class="${balance < 0 ? 'negative' : ''}">${money(balance)}</strong><small>Account · ${account.id}</small></article>`;
    }).join('');
    $('#daily-balance').innerHTML = balanceRows([state.date]);
  }
  function renderAccounts() {
    $('#account-directory').innerHTML = accounts.map(account => `<tr><td><div class="transaction-name"><span class="account-icon ${account.color}">${icon(account.icon)}</span><strong>${account.name}</strong></div></td><td>${account.id}</td><td>${account.group}<small>${groupFor(account).name}</small></td><td>${account.description}</td><td class="amount ${accountBalance(account.id) < 0 ? 'negative' : ''}">${money(accountBalance(account.id))}</td></tr>`).join('');
    $('#account-groups').innerHTML = groups.map(group => `<tr><td>${group.id}</td><td>${group.name}</td><td class="number"><span class="count-pill">${accounts.filter(account => account.group === group.id).length}</span></td></tr>`).join('');
    $('#account-balance-note').textContent = 'Balances through ' + dateLabel(state.date) + '. Reference IDs match the spreadsheet structure.';
  }
  function renderCategories() {
    ['income', 'expense'].forEach(type => {
      $('#' + type + '-categories').innerHTML = categories[type].map(category => `<tr><td>${category.id}</td><td><strong>${category.name}</strong></td><td>${escapeHtml(category.description)}</td></tr>`).join('');
      $('#' + type + '-subcategories').innerHTML = categories[type].flatMap(category => category.children.map(child => `<tr><td>${child.id}</td><td>${child.name}</td><td>${category.id}<small>${category.name}</small></td></tr>`)).join('');
    });
  }
  function renderTransactions() {
    const records = filteredRecords();
    $('#transaction-count').textContent = records.length + ' matching transactions';
    ['income', 'expense'].forEach(type => {
      const matches = records.filter(record => record.type === type);
      $('#' + type + '-section').hidden = filter !== 'all' && filter !== type;
      $('#filtered-' + type).textContent = money(sum(matches.map(record => record.amount)));
      $('#' + type + '-transactions').innerHTML = matches.map(record => {
        const account = accountFor(record);
        const category = categoryFor(record);
        const child = subcategoryFor(record);
        return `<tr><td class="date-cell">${dateLabel(record.date)}<small>${record.time}</small></td><td>${groupFor(account).name}<small>${account.group}</small></td><td><strong>${account.name}</strong><small>${account.id}</small></td><td>${category.name}<small>${category.id}</small></td><td>${child.name}<small>${child.id}</small></td><td class="amount ${type === 'income' ? 'positive' : ''}">${money(record.amount)}</td><td>${escapeHtml(record.note || '—')}</td></tr>`;
      }).join('') || emptyRow(7);
    });
    $('[data-action="export"]').disabled = !records.length;
  }
  function reportDates() { return [...new Set(state.records.map(record => record.date))].sort().reverse(); }
  function renderReports() {
    const dates = reportDates();
    $('#report-net').textContent = money(sum(state.records.map(record => record.type === 'income' ? record.amount : -record.amount)));
    $('#report-day-count').textContent = `${dates.length} recorded ${dates.length === 1 ? 'day' : 'days'} · All accounts`;
    $('#report-balances').innerHTML = dates.length ? balanceRows(dates) : emptyRow(5);
    $('[data-action="export"]').disabled = !dates.length;
  }
  function render() {
    if ($('#selected-date')) $('#selected-date').value = state.date;
    $('#nav-count').textContent = state.records.length;
    renderStorageWarning();
    ({ overview: renderOverview, accounts: renderAccounts, categories: renderCategories, transactions: renderTransactions, reports: renderReports })[page]();
  }

  function renderDialog() {
    $('#dialog-root').innerHTML = `<dialog id="transaction-dialog" class="modal" aria-labelledby="dialog-title">
      <div class="modal-heading"><div><h2 id="dialog-title">New transaction</h2><p>A little clarity for every rupee.</p></div><button class="button icon-button" data-action="close-dialog" aria-label="Close dialog">${icon('close')}</button></div>
      <form id="transaction-form"><div class="form-grid">
        <label class="full-width">Transaction type<select id="entry-type" name="type"><option value="expense">Expense · Money out</option><option value="income">Income · Money in</option></select></label>
        <label>Amount (?)<input name="amount" type="number" min="0.01" max="999999999" step="0.01" placeholder="0.00" required></label>
        <label>Date<input name="date" type="date" min="1900-01-01" max="9999-12-31" required></label>
        <label class="full-width">Account<select name="account">${accounts.map(account => `<option value="${account.id}">${account.name} · ${account.id}</option>`).join('')}</select></label>
        <label>Category<select id="entry-category" name="category"></select></label>
        <label>Subcategory<select id="entry-subcategory" name="subcategory"></select></label>
        <label class="full-width">Note<textarea name="note" rows="3" maxlength="160" placeholder="What was this transaction for? (optional)"></textarea></label>
      </div><p id="form-error" class="form-error" role="alert" hidden></p><p class="form-hint">${icon('info')}Saved in this browser only. Export a CSV to keep a copy.</p>
      <div class="modal-actions"><button type="button" class="button secondary" data-action="close-dialog">Cancel</button><button type="submit" class="button primary">${icon('check')}Save transaction</button></div></form>
    </dialog>`;
    const dialog = $('#transaction-dialog');
    const form = $('#transaction-form');
    function updateSubcategories() {
      const category = categories[$('#entry-type').value].find(item => item.id === $('#entry-category').value);
      $('#entry-subcategory').innerHTML = category.children.map(child => `<option value="${child.id}">${child.name}</option>`).join('');
    }
    function updateCategories() {
      $('#entry-category').innerHTML = categories[$('#entry-type').value].map(category => `<option value="${category.id}">${category.name}</option>`).join('');
      updateSubcategories();
    }
    $('#entry-type').addEventListener('change', updateCategories);
    $('#entry-category').addEventListener('change', updateSubcategories);
    $$('[data-action="add"]').forEach(button => button.addEventListener('click', () => {
      form.reset();
      form.elements.date.value = state.date;
      $('#form-error').hidden = true;
      updateCategories();
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      form.elements.amount.focus();
    }));
    $$('[data-action="close-dialog"]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
    dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const record = {
        id: crypto.randomUUID(), date: data.get('date'), time: new Date().toTimeString().slice(0, 5), type: data.get('type'),
        account: data.get('account'), category: data.get('category'), subcategory: data.get('subcategory'),
        amount: Math.round(Number(data.get('amount')) * 100) / 100, note: data.get('note').trim()
      };
      if (!validRecord(record)) {
        $('#form-error').textContent = 'Enter a valid date, category, account, and amount greater than zero.';
        $('#form-error').hidden = false;
        return;
      }
      state.records.push(record);
      state.date = record.date;
      filter = 'all';
      query = '';
      if ($('#transaction-search')) $('#transaction-search').value = '';
      updateFilterButtons();
      saveState();
      render();
      dialog.close();
      clearTimeout(toastTimer);
      $('#toast').innerHTML = icon('check') + 'Transaction added successfully';
      $('#toast').hidden = false;
      toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4500);
    });
  }
  function updateFilterButtons() {
    $$('[data-filter]').forEach(button => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function exportCsv() {
    let rows;
    if (page === 'reports') {
      rows = [['Date', 'Opening balance (INR)', 'Total income (INR)', 'Total expense (INR)', 'Closing balance (INR)'], ...reportDates().map(date => {
        const totals = totalsFor(date);
        return [date, totals.opening, totals.income, totals.expense, totals.closing];
      })];
    } else {
      rows = [['Date', 'Time', 'Type', 'Account group ID', 'Account group', 'Account ID', 'Account', 'Category ID', 'Category', 'Subcategory ID', 'Subcategory', 'Amount (INR)', 'Note'], ...filteredRecords().map(record => {
        const account = accountFor(record);
        return [record.date, record.time, record.type, account.group, groupFor(account).name, account.id, account.name, record.category, categoryFor(record).name, record.subcategory, subcategoryFor(record).name, record.amount, record.note];
      })];
    }
    const cell = value => {
      let text = String(value);
      if (typeof value === 'string' && /^[\s]*[=+\-@\t\r\n]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const csv = '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = page === 'reports' ? 'ledgerly-daily-balances.csv' : 'ledgerly-transactions.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  renderShell();
  renderDialog();
  $$('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
  $('#selected-date')?.addEventListener('change', event => {
    if (!validDate(event.target.value)) { event.target.value = state.date; return; }
    state.date = event.target.value;
    saveState();
    render();
  });
  $('#transaction-search')?.addEventListener('input', event => { query = event.target.value.trim().toLowerCase(); render(); });
  $('#all-dates')?.addEventListener('change', event => { allDates = event.target.checked; render(); });
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; updateFilterButtons(); render(); }));
  $('[data-action="export"]')?.addEventListener('click', exportCsv);
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) { state = readState(); render(); }
  });
  render();
})();
