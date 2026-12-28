// For instructors and admins: the classes of an organization and who is in each.
(async () => {
  const { $, el, call, tabs, fail, twice, checklist, orgPick, person, table } = window.CLS;
  const P = new URLSearchParams(location.search), at = 'modules?org=' + encodeURIComponent(P.get('org') || '');
  let B = await call('GET', at), editing = null, picks = null;
  if (B.error) return fail(B.error);
  tabs('students', B.admin ? B.org : null); orgPick(B, 'students');
  const q = o => { const s = new URLSearchParams({ ...(B.admin ? { org: B.org } : {}), ...o }).toString(); return s ? '?' + s : ''; };

  function edit(c) {
    editing = c; fail(''); $('#form').hidden = false; $('#formh').textContent = c ? 'Edit ' + c.name : 'New class'; $('#name').value = c ? c.name : '';
    picks = checklist(B.people, c ? c.people : []); $('#pickers').replaceChildren(picks.node);
    $('#form').scrollIntoView({ block: 'start' }); if (!c) $('#name').focus({ preventScroll: true });
  }
  function draw() {
    $('#new').hidden = $('#all').hidden = $('#people').hidden = false; $('#none').hidden = B.classes.length > 0;
    $('#list').replaceChildren(...B.classes.map(c => {
      const mods = B.modules.filter(m => m.to.all || m.to.classes.includes(c.id)).length;
      return el('li', {}, el('div', {}, el('b', {}, c.name), el('small', {}, `${c.people.length === 1 ? '1 student' : c.people.length + ' students'}, ${mods === 1 ? '1 module' : (mods || 'no') + ' modules'} assigned`)),
        el('div', { class: 'row' }, el('a', { class: 'quiet small', href: 'classes' + q({ class: c.id }) }, 'How it is doing'), el('button', { type: 'button', class: 'quiet small', 'aria-label': 'Edit ' + c.name, on: { click: () => edit(c) } }, 'Edit'),
          twice('Remove', 'Tap again: students and their results stay', async b => { const r = await call('DELETE', 'groups', { id: c.id }); if (r.error) { fail(r.error); b.disabled = false; } else { if (editing === c) $('#form').hidden = true; load(); } })));
    }));
    const n = B.people.length; $('#count').textContent = n === 1 ? '1 student' : n + ' students';
    $('#how').replaceChildren(...(B.admin ? ['Add students and set instructors on the ', el('a', { href: 'organization' }, 'Organization page'), '.'] : ['New students are added to your organization by its administrator. Then you put them in classes here.']));
    $('#table').replaceChildren(n ? table(['Student', 'Classes'], B.people.map(p => [person(p), B.classes.filter(c => c.people.includes(p.id)).map(c => c.name).join(', ') || 'None yet'])) : '');
  }
  async function load() { const r = await call('GET', at); if (r.error) return fail(r.error); B = r; draw(); }
  $('#new').addEventListener('click', () => edit(null));
  $('#cancel').addEventListener('click', () => { $('#form').hidden = true; fail(''); });
  $('#form').addEventListener('submit', async e => {
    e.preventDefault(); fail(''); $('#save').disabled = true;
    const r = await call(editing ? 'PATCH' : 'POST', 'groups', { id: editing ? editing.id : undefined, org: B.org, name: $('#name').value, people: picks.get() });
    $('#save').disabled = false;
    if (r.error) { fail(r.error); return $('#err').scrollIntoView({ block: 'center' }); }
    $('#form').hidden = true; load();
  });
  draw();
  const c = B.classes.find(x => x.id === P.get('class')); if (c) edit(c);
})();
