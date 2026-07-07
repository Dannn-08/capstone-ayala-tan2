const DB_KEY = 'bukal_sk_cloud_v1';
const SESSION_KEY = 'bukal_sk_session_v1';

const names = [
  'Alyssa Mendoza',
  'John Paul Reyes',
  'Kyla Santos',
  'Mark Anthony Dela Cruz',
  'Rhea Villanueva',
  'Jerome Garcia',
  'Nicole Flores',
  'Christian Bautista',
  'Angelica Ramos',
  'Miguel Lopez',
  'Bianca Castro',
  'Joshua Rivera',
  'Princess Aquino',
  'Daniel Torres',
  'Jasmine Navarro',
  'Carlo Macalalad',
  'Trisha Perez',
  'Ryan Mercado'
];

const sampleYouth = names.map((name, i) => ({
  id: 1000 + i,
  name,
  age: [16,18,21,24,19,22,17,25,20,23,15,26,18,21,24,19,17,22][i],
  sex: i % 2 ? 'Male' : 'Female',
  address: ['Purok 1','Purok 2','Purok 3','Purok 4','Sitio Centro','Purok 5'][i % 6] + ', Brgy. Bukal',
  education: ['High School','Senior High','College','Out of School Youth','Vocational'][i % 5],
  employment: ['Student','Employed','Unemployed','Self-employed'][i % 4],
  voter: i % 3 === 0 ? 'Registered' : 'Not Registered',
  status: i % 5 === 0 ? 'Pending' : 'Active',
  participation: [64,88,42,71,93,57,78,35,82,69,51,73,86,48,91,60,77,55][i],
  hobbies: ['Basketball','Volleyball','Badminton','Esports','Dancing','Singing','Arts','Coding'][i % 8],
  needs: i % 6 === 0 ? 'Needs scholarship assistance' : 'None',
  date: '2026-05-' + String((i % 20) + 1).padStart(2, '0')
}));

const sampleUsers = [
  {
    id: 1,
    name: 'SK Administrator',
    email: 'admin@bukal-sk.gov.ph',
    role: 'Admin',
    status: 'Active'
  },
  {
    id: 2,
    name: 'Barangay Staff',
    email: 'staff@bukal.gov.ph',
    role: 'Staff',
    status: 'Active'
  },
  {
    id: 3,
    name: 'Youth Resident',
    email: 'youth@email.com',
    role: 'Youth User',
    status: 'Active'
  }
];

const sampleAudit = [
  {
    time: '2026-05-20 08:00 AM',
    user: 'SK Administrator',
    action: 'Logged in',
    module: 'Authentication',
    ip: 'Firebase Auth'
  },
  {
    time: '2026-05-20 08:21 AM',
    user: 'Barangay Staff',
    action: 'Updated youth profile',
    module: 'Youth Directory',
    ip: 'Cloud Firestore'
  },
  {
    time: '2026-05-20 09:04 AM',
    user: 'SK Administrator',
    action: 'Generated PDF analytics report',
    module: 'Reports',
    ip: 'Cloud Storage'
  },
  {
    time: '2026-05-20 10:32 AM',
    user: 'Youth Resident',
    action: 'Submitted registration form',
    module: 'Online Registration',
    ip: 'Web App'
  },
  {
    time: '2026-05-20 11:18 AM',
    user: 'SK Administrator',
    action: 'Activated user account',
    module: 'User Management',
    ip: 'Firebase Auth'
  }
];

function seed() {
  if (!localStorage.getItem(DB_KEY)) {
    localStorage.setItem(DB_KEY, JSON.stringify({
      youth: sampleYouth,
      users: sampleUsers,
      audit: sampleAudit,
      announcements: [
        'Barangay Bukal youth sports league registration is now open.',
        'SK leadership training orientation will be held this Saturday.',
        'Scholarship profiling and skills mapping update is ongoing.'
      ],
      events: [
        'Clean-up Drive - May 25, 2026',
        'Youth Assembly - June 02, 2026',
        'Digital Literacy Workshop - June 15, 2026'
      ]
    }));
  }
}

function db() {
  seed();
  return JSON.parse(localStorage.getItem(DB_KEY));
}

function save(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function session() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
}

function login(e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const role = document.querySelector('input[name="role"]:checked').value;

  if ((username === 'admin' || username === 'staff' || username === 'youth') && password === 'bukal2026') {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      username,
      role,
      name: role === 'Admin' ? 'SK Administrator' : 'Youth Resident'
    }));

    addAudit(role === 'Admin' ? 'SK Administrator' : 'Youth Resident', 'Logged in', 'Authentication');

    location.href = role === 'Admin' ? 'admin-dashboard.html' : 'youth-dashboard.html';
  } else {
    document.getElementById('loginError').style.display = 'block';
  }
}

function logoutConfirm() {
  document.getElementById('logoutModal')?.classList.add('show');
}

function closeLogout() {
  document.getElementById('logoutModal')?.classList.remove('show');
}

function doLogout() {
  addAudit(session()?.name || 'User', 'Logged out', 'Authentication');
  localStorage.removeItem(SESSION_KEY);
  location.href = 'login.html';
}

function addAudit(user, action, module) {
  const data = db();

  data.audit.unshift({
    time: new Date().toLocaleString('en-PH', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }),
    user,
    action,
    module,
    ip: 'Firebase Cloud'
  });

  save(data);
}

function protect() {
  if (
    !session() &&
    !location.pathname.endsWith('login.html') &&
    !location.pathname.endsWith('index.html')
  ) {
    location.href = 'login.html';
  }
}

function layout(active, title) {
  protect();

  const s = session() || {
    role: 'Guest',
    name: 'Guest'
  };

  const adminNav = [
    'admin-dashboard|Dashboard',
    'directory|Youth Directory',
    'analytics|Analytics',
    'reports|Reports',
    'audit|Audit Trail',
    'users|User Management',
    'profile|Profile'
  ];

  const youthNav = [
    'youth-dashboard|My Dashboard',
    'registration|Registration',
    'profile|Profile',
    'reports|My Records'
  ];

  const list = (s.role === 'Youth User' ? youthNav : adminNav).map(x => {
    let [href, label] = x.split('|');

    return `
      <a class="${active === href ? 'active' : ''}" href="${href}.html">
        <span>${icon(label)}</span>${label}
      </a>
    `;
  }).join('');

  document.write(`
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-logo">SK</div>
        <div>
          <strong>Bukal Youth IS</strong>
          <span>Firebase-powered Cloud</span>
        </div>
      </div>

      <nav class="nav">
        ${list}
        <a href="#" onclick="logoutConfirm()"><span>⏻</span>Logout</a>
      </nav>

      <p class="footer-note">
        Barangay Bukal, Pagbilao, Quezon<br>
        Role-Based Access Control
      </p>
    </aside>

    <main class="main">
      <div class="mobile-top">
        <button class="btn btn-soft" onclick="toggleSidebar()">☰ Menu</button>
      </div>

      <div class="topbar">
        <div>
          <h1>${title}</h1>
          <p class="muted">Web-Based Youth Information System with Data Analytics</p>
        </div>

        <div class="topbar-actions">
          <span class="cloud-pill">☁ Firebase Connected</span>
          <input class="search" placeholder="Search records, reports, logs...">
          <div class="avatar">${s.name[0] || 'U'}</div>
        </div>
      </div>
  `);
}

function closeLayout() {
  document.write(`
      <div class="modal-backdrop" id="logoutModal">
        <div class="modal">
          <h2>Secure Logout</h2>
          <p class="muted">Are you sure you want to end your secure session? Unsaved changes should be saved before leaving.</p>

          <div class="actions">
            <button class="btn btn-primary" onclick="doLogout()">Yes, logout</button>
            <button class="btn btn-outline" onclick="closeLogout()">Cancel</button>
          </div>
        </div>
      </div>
    </main>
  `);
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function icon(t) {
  return {
    'Dashboard': '▦',
    'Youth Directory': '☷',
    'Analytics': '◔',
    'Reports': '▣',
    'Audit Trail': '☰',
    'User Management': '⚙',
    'Profile': '◉',
    'My Dashboard': '▦',
    'Registration': '✎',
    'My Records': '▣'
  }[t] || '•';
}

function stats() {
  const y = db().youth;

  return {
    total: y.length,
    active: y.filter(x => x.status === 'Active').length,
    male: y.filter(x => x.sex === 'Male').length,
    female: y.filter(x => x.sex === 'Female').length,
    voters: y.filter(x => x.voter === 'Registered').length,
    students: y.filter(x => x.employment === 'Student').length
  };
}

function statCards() {
  const s = stats();

  return `
    <div class="grid grid-4">
      <div class="card stat">
        <div>
          <h3>Total Registered Youth</h3>
          <strong>${s.total}</strong>
          <p class="delta">+12.4% this month</p>
        </div>
        <div class="icon">👥</div>
      </div>

      <div class="card stat">
        <div>
          <h3>Active Youth</h3>
          <strong>${s.active}</strong>
          <p class="delta">Verified records</p>
        </div>
        <div class="icon">✓</div>
      </div>

      <div class="card stat">
        <div>
          <h3>Male / Female</h3>
          <strong>${s.male}/${s.female}</strong>
          <p class="delta">Gender profile</p>
        </div>
        <div class="icon">◐</div>
      </div>

      <div class="card stat">
        <div>
          <h3>Registered Voters</h3>
          <strong>${s.voters}</strong>
          <p class="delta">Civic status</p>
        </div>
        <div class="icon">☑</div>
      </div>
    </div>
  `;
}

function tableRows() {
  return db().youth.map(y => `
    <tr>
      <td>
        <strong>${y.name}</strong><br>
        <span class="muted">ID ${y.id}</span>
      </td>
      <td>${y.age}</td>
      <td>${y.sex}</td>
      <td>${y.address}</td>
      <td>${y.education}</td>
      <td>${y.employment}</td>
      <td><span class="badge ${y.status === 'Active' ? 'success' : 'warn'}">${y.status}</span></td>
      <td>
        <div class="actions">
          <button class="mini-btn">View</button>
          <button class="mini-btn">Edit</button>
          <button class="mini-btn" onclick="deleteYouth(${y.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function deleteYouth(id) {
  const data = db();

  data.youth = data.youth.filter(y => y.id !== id);

  addAudit('SK Administrator', 'Deleted youth record ' + id, 'Youth Directory');
  save(data);

  location.reload();
}

function filterTable(q) {
  q = (q || document.getElementById('searchYouth')?.value || '').toLowerCase();

  document.querySelectorAll('#youthRows tr').forEach(r => {
    r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function countBy(field) {
  const c = {};

  db().youth.forEach(x => {
    c[x[field]] = (c[x[field]] || 0) + 1;
  });

  return c;
}

function chart(id, type, labels, data, label = 'Count') {
  const el = document.getElementById(id);

  if (!el || !window.Chart) return;

  new Chart(el, {
    type,
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: [
            '#0F2D52',
            '#4E8FDA',
            '#9CC3EF',
            '#98A2B3',
            '#D0D5DD',
            '#1C5A91',
            '#6AA5E7',
            '#E4E7EC'
          ],
          borderColor: '#fff',
          borderWidth: 2,
          tension: .35,
          fill: type === 'line'
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      },
      scales: type === 'doughnut' || type === 'pie'
        ? {}
        : {
          y: {
            beginAtZero: true
          }
        }
    }
  });
}

function renderCharts() {
  const gender = countBy('sex');
  const edu = countBy('education');
  const emp = countBy('employment');
  const voter = countBy('voter');
  const hobby = countBy('hobbies');

  chart('genderChart', 'doughnut', Object.keys(gender), Object.values(gender));
  chart('educationChart', 'bar', Object.keys(edu), Object.values(edu), 'Youth');
  chart('employmentChart', 'pie', Object.keys(emp), Object.values(emp));
  chart('voterChart', 'bar', Object.keys(voter), Object.values(voter));
  chart('hobbyChart', 'bar', Object.keys(hobby), Object.values(hobby));
  chart('trendChart', 'line', ['Jan', 'Feb', 'Mar', 'Apr', 'May'], [7, 10, 13, 16, db().youth.length], 'Registrations');
}

function registerYouth(e) {
  e.preventDefault();

  const f = new FormData(e.target);
  const data = db();

  data.youth.unshift({
    id: Date.now(),
    name: f.get('name'),
    age: +f.get('age'),
    sex: f.get('sex'),
    address: f.get('address'),
    education: f.get('education'),
    employment: f.get('employment'),
    voter: f.get('voter'),
    status: 'Pending',
    participation: 20,
    hobbies: f.get('hobbies'),
    needs: f.get('needs') || 'None',
    date: new Date().toISOString().slice(0, 10)
  });

  save(data);
  addAudit(f.get('name'), 'Submitted online youth registration', 'Online Registration');

  alert('Youth registration submitted successfully. Record is now pending verification.');
  location.href = 'youth-dashboard.html';
}

function exportCSV() {
  const y = db().youth;

  const csv = [
    'Name,Age,Sex,Address,Education,Employment,Voter,Status'
  ].concat(
    y.map(r => [
      r.name,
      r.age,
      r.sex,
      r.address,
      r.education,
      r.employment,
      r.voter,
      r.status
    ].join(','))
  ).join('\n');

  const a = document.createElement('a');

  a.href = URL.createObjectURL(new Blob([csv], {
    type: 'text/csv'
  }));

  a.download = 'barangay-bukal-youth-report.csv';
  a.click();

  addAudit('SK Administrator', 'Exported Excel/CSV report', 'Reports');
}

function printReport() {
  addAudit('SK Administrator', 'Printed report preview', 'Reports');
  window.print();
}

function auditRows() {
  return db().audit.map(a => `
    <tr>
      <td>${a.time}</td>
      <td>${a.user}</td>
      <td>${a.action}</td>
      <td>${a.module}</td>
      <td><span class="badge blue">${a.ip}</span></td>
    </tr>
  `).join('');
}

function userRows() {
  return db().users.map(u => `
    <tr>
      <td>
        <strong>${u.name}</strong><br>
        <span class="muted">${u.email}</span>
      </td>
      <td>${u.role}</td>
      <td><span class="badge ${u.status === 'Active' ? 'success' : 'gray'}">${u.status}</span></td>
      <td>
        <div class="actions">
          <button class="mini-btn">Update</button>
          <button class="mini-btn">Assign Role</button>
          <button class="mini-btn">Deactivate</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function addUser(e) {
  e.preventDefault();

  const f = new FormData(e.target);
  const data = db();

  data.users.push({
    id: Date.now(),
    name: f.get('name'),
    email: f.get('email'),
    role: f.get('role'),
    status: 'Active'
  });

  save(data);
  addAudit('SK Administrator', 'Added user ' + f.get('email'), 'User Management');

  location.reload();
}

seed();