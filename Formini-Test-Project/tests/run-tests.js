const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const pick = (name, fallback = '') => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};

const suite = pick('--suite', 'all');
const backendUrl = pick('--backend-url', '');
const frontendUrl = pick('--frontend-url', '');
const projectRoot = path.resolve(__dirname, '..', '..');
const cases = [];
const logs = [];

function file(relativePath) {
  return path.join(projectRoot, relativePath);
}

function read(relativePath) {
  return fs.readFileSync(file(relativePath), 'utf8');
}

function add(status, name, message) {
  cases.push({ status, name, message });
}

function assertSource(name, relativePath, checks) {
  try {
    const source = read(relativePath);
    for (const [label, pattern] of checks) {
      const ok = pattern instanceof RegExp ? pattern.test(source) : source.includes(pattern);
      add(ok ? 'PASS' : 'FAIL', `${name}: ${label}`, ok ? 'Found expected implementation.' : `Missing ${pattern}`);
    }
  } catch (error) {
    add('FAIL', name, `Cannot read ${relativePath}: ${error.message}`);
  }
}

async function staticSuite() {
  assertSource('Admin categories', 'angular-client/src/app/features/admin/categories/categories.component.ts', [
    ['live search binding', 'setSearch($event)'],
    ['admin fallback token guarded', "token.startsWith('admin-jwt')"],
    ['local delete hidden list', 'admin_categories_hidden'],
    ['backend delete call', "/admin/categories/${encodeURIComponent(c.id || c.slug)}"],
  ]);
  assertSource('Backend categories', 'backend/src/modules/catalogue/courses.service.ts', [
    ['active-only admin query', "category.actif = :active"],
    ['soft delete service', 'category.actif = false'],
    ['defaults do not revive deleted rows', 'actif: current.actif'],
  ]);
  assertSource('Activity logs route', 'angular-client/src/app/app.routes.ts', [
    ['admin activity logs route', "path: 'activity-logs'"],
    ['project tests route', "path: 'project-tests'"],
  ]);
  assertSource('Admin project tests page', 'angular-client/src/app/features/admin/project-tests/project-tests.component.ts', [
    ['embeds runner GUI', 'runner_gui.html'],
    ['shows runner URL', 'http://127.0.0.1:9100'],
    ['calls auto-start endpoint', '/admin/test-runner/start'],
  ]);
  assertSource('Backend test runner endpoint', 'backend/src/modules/test-runner/test-runner.controller.ts', [
    ['admin start route', "Post('start')"],
    ['admin status route', "Get('status')"],
  ]);
  assertSource('Certificate button', 'angular-client/src/app/features/candidat/mes-cours/mes-cours.component.ts', [
    ['button renamed to Certificate', '>Certificate</button>'],
  ]);
  assertSource('Counter directive', 'angular-client/src/app/shared/directives/count-up.directive.ts', [
    ['standalone directive', 'standalone: true'],
    ['requestAnimationFrame animation', 'requestAnimationFrame'],
  ]);
  for (const target of [
    'angular-client/src/app/features/home/home.component.ts',
    'angular-client/src/app/features/admin/dashboard/dashboard.component.ts',
    'angular-client/src/app/features/admin/reports/reports.component.ts',
    'angular-client/src/app/features/candidat/dashboard/dashboard.component.ts',
    'angular-client/src/app/features/formateur/dashboard/dashboard.component.ts',
  ]) {
    assertSource(`Count-up import ${path.basename(path.dirname(target))}`, target, [['uses CountUpDirective', 'CountUpDirective'], ['uses appCountUp binding', 'appCountUp']]);
  }
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}
  return { response, data, text };
}

async function frontendSuite() {
  if (!frontendUrl) {
    add('SKIP', 'Frontend URL', 'No frontend URL supplied.');
    return;
  }
  for (const route of ['/admin/categories', '/admin/activity-logs', '/admin/project-tests', '/admin/dashboard', '/admin/reports', '/candidat/mes-cours']) {
    try {
      const response = await fetch(frontendUrl.replace(/\/$/, '') + route);
      add(response.ok ? 'PASS' : 'FAIL', `Frontend route ${route}`, `HTTP ${response.status}`);
    } catch (error) {
      add('SKIP', `Frontend route ${route}`, `Frontend not reachable: ${error.message}`);
    }
  }
}

async function backendSuite() {
  if (!backendUrl) {
    add('SKIP', 'Backend URL', 'No backend URL supplied.');
    return;
  }
  const base = backendUrl.replace(/\/$/, '');
  let token = '';
  try {
    const login = await fetchJson(`${base}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@formini.com', motDePasse: 'admin123', password: 'admin123' }),
    });
    token = login.data?.data?.accessToken || login.data?.accessToken || '';
    add(token ? 'PASS' : 'FAIL', 'Admin login', token ? 'admin@formini.com authenticated.' : `No token in login response HTTP ${login.response.status}`);
  } catch (error) {
    add('SKIP', 'Admin login', `Backend not reachable: ${error.message}`);
    return;
  }
  const auth = { Authorization: `Bearer ${token}` };
  try {
    const stamp = Date.now();
    const created = await fetchJson(`${base}/admin/categories`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ nom: `Runner Category ${stamp}`, slug: `runner-category-${stamp}`, description: 'Created by Formini test runner', icone: 'book' }),
    });
    const category = created.data?.data;
    add(created.response.ok && category?.id ? 'PASS' : 'FAIL', 'Create category API', `HTTP ${created.response.status}`);
    const searched = await fetchJson(`${base}/admin/categories?search=runner-category-${stamp}`, { headers: auth });
    const found = JSON.stringify(searched.data || {}).includes(`runner-category-${stamp}`);
    add(found ? 'PASS' : 'FAIL', 'Search category API', found ? 'Created category found by search.' : `HTTP ${searched.response.status}`);
    if (category?.id) {
      const deleted = await fetchJson(`${base}/admin/categories/${encodeURIComponent(category.id)}`, { method: 'DELETE', headers: auth });
      add(deleted.response.ok ? 'PASS' : 'FAIL', 'Delete category API', `HTTP ${deleted.response.status}`);
    }
    const logsResponse = await fetchJson(`${base}/admin/activity-logs`, { headers: auth });
    add(logsResponse.response.ok ? 'PASS' : 'FAIL', 'Activity logs API', `HTTP ${logsResponse.response.status}`);
  } catch (error) {
    add('FAIL', 'Backend API flow', error.message);
  }
}

(async () => {
  if (suite === 'all' || suite === 'static') await staticSuite();
  if (suite === 'all' || suite === 'frontend') await frontendSuite();
  if (suite === 'all' || suite === 'backend') await backendSuite();
  const result = {
    suite,
    passed: cases.filter((item) => item.status === 'PASS').length,
    failed: cases.filter((item) => item.status === 'FAIL').length,
    skipped: cases.filter((item) => item.status === 'SKIP').length,
    cases,
    logs,
    createdAt: new Date().toISOString(),
  };
  const reportsDir = path.join(projectRoot, 'Formini-Test-Project', 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, 'latest-results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
})();
