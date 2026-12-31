// 界面逻辑：列表、筛选、详情、新增/编辑、照片压缩上传。
(function () {
  'use strict';

  const store = window.PMA_STORE;
  const P = window.PMA_PRESETS;
  const $ = (id) => document.getElementById(id);

  let models = [];
  let canWrite = false;
  let current = null;        // 详情页正在看的记录
  let pendingPhoto = null;   // 待上传的压缩图 { main, thumb, ext, preview }
  let toastTimer = null;

  // ---------- 基础工具 ----------
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toast(msg, isError) {
    const el = $('toast');
    el.textContent = msg;
    el.className = 'toast' + (isError ? ' error' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, isError ? 5000 : 2500);
  }

  function showError(msg) {
    const el = $('error-banner');
    el.textContent = '出错了：' + msg;
    el.hidden = false;
  }

  window.addEventListener('error', (e) => showError(e.message || '未知错误'));
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason;
    showError((r && r.message) || String(r));
  });

  function serial(seq) {
    return 'PMA-' + String(seq == null ? 0 : seq).padStart(4, '0');
  }

  function categoryName(id) {
    const c = P.categories.find((x) => x.id === id);
    return c ? c.name : (id || '未分类');
  }

  function scaleValue(s) {
    const m = /(\d+)/.exec(String(s || ''));
    return m ? Number(m[1]) : 9999;
  }

  function kb(bytes) {
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  // ---------- 预设 ----------
  function fillSelect(sel, values, allLabel) {
    const cur = sel.value;
    sel.innerHTML = '';
    if (allLabel) {
      const o = document.createElement('option');
      o.value = ''; o.textContent = allLabel;
      sel.appendChild(o);
    }
    values.forEach((v) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = v;
      sel.appendChild(o);
    });
    sel.value = cur;
  }

  function fillCategorySelect(sel, categories, allLabel) {
    const cur = sel.value;
    sel.innerHTML = '';
    if (allLabel) {
      const o = document.createElement('option');
      o.value = ''; o.textContent = allLabel;
      sel.appendChild(o);
    }
    categories.forEach((c) => {
      const o = document.createElement('option');
      o.value = c.id; o.textContent = c.name;
      sel.appendChild(o);
    });
    if (Array.from(sel.options).some((o) => o.value === cur)) sel.value = cur;
  }

  function brandsForCategory(cat) {
    const list = (P.brands[cat] || []).concat(P.brands.other || []);
    const seen = new Set();
    const out = [];
    list.concat(models.map((m) => m.brand)).forEach((b) => {
      const key = String(b || '').trim();
      if (key && !seen.has(key)) { seen.add(key); out.push(key); }
    });
    return out;
  }

  function refreshFormPresets() {
    const cat = $('form-category').value || 'airliner';
    const dl = $('brand-list');
    dl.innerHTML = '';
    brandsForCategory(cat).forEach((b) => {
      const o = document.createElement('option');
      o.value = b;
      dl.appendChild(o);
    });
    const sl = $('scale-list');
    sl.innerHTML = '';
    P.scales.concat(models.map((m) => m.scale)).forEach((s) => {
      const v = String(s || '').trim();
      if (!v) return;
      if (Array.from(sl.options).some((o) => o.value === v)) return;
      const o = document.createElement('option');
      o.value = v;
      sl.appendChild(o);
    });
  }

  // ---------- 筛选与渲染 ----------
  function uniqueValues(field) {
    const set = new Set();
    models.forEach((m) => { const v = String(m[field] || '').trim(); if (v) set.add(v); });
    return Array.from(set);
  }

  function renderFilters() {
    const cats = P.categories.filter((c) => models.some((m) => m.category === c.id));
    fillCategorySelect($('f-category'), cats, '全部类别');
    const scales = P.scales.concat(uniqueValues('scale')).filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => scaleValue(a) - scaleValue(b));
    fillSelect($('f-scale'), scales, '全部比例');
    fillSelect($('f-brand'), uniqueValues('brand').sort((a, b) => a.localeCompare(b, 'zh-Hans-CN')), '全部厂商');
  }

  function filtered() {
    const q = $('f-q').value.trim().toLowerCase();
    const cat = $('f-category').value;
    const scale = $('f-scale').value;
    const brand = $('f-brand').value;
    const special = $('f-special').checked;
    const sort = $('f-sort').value;

    const rows = models.filter((m) => {
      if (cat && m.category !== cat) return false;
      if (scale && m.scale !== scale) return false;
      if (brand && m.brand !== brand) return false;
      if (special && !m.special_livery) return false;
      if (q) {
        const hay = [m.brand, m.aircraft_type, m.operator, m.registration, m.livery, m.item_no, m.story, m.note, serial(m.seq)]
          .join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dir = sort === 'seq-asc' ? 1 : -1;
    rows.sort((a, b) => {
      if (sort === 'scale') return scaleValue(a.scale) - scaleValue(b.scale) || (b.seq - a.seq);
      if (sort === 'brand') return String(a.brand).localeCompare(String(b.brand), 'zh-Hans-CN') || (b.seq - a.seq);
      return (a.seq - b.seq) * dir;
    });
    return rows;
  }

  function renderStats(rows) {
    const total = models.length;
    const byScale = {};
    models.forEach((m) => { byScale[m.scale] = (byScale[m.scale] || 0) + 1; });
    const scaleText = Object.keys(byScale)
      .sort((a, b) => scaleValue(a) - scaleValue(b))
      .map((s) => s + ' ' + byScale[s] + ' 架').join(' · ');
    const special = models.filter((m) => m.special_livery).length;
    let text = '共 ' + total + ' 架';
    if (scaleText) text += '（' + scaleText + '）';
    if (special) text += ' · 特殊涂装 ' + special + ' 架';
    if (rows.length !== total) text += ' · 当前筛选 ' + rows.length + ' 架';
    $('stats').textContent = text;
  }

  function cardHtml(m) {
    const url = store.photoUrl(m, 'thumb');
    const title = m.aircraft_type || m.brand || '未命名';
    const subs = [m.operator, m.registration].filter(Boolean).join(' · ');
    const tags = [m.scale, categoryName(m.category)].filter(Boolean)
      .map((t) => '<span class="tag">' + esc(t) + '</span>').join('');
    const special = m.special_livery ? '<span class="tag accent">特殊涂装</span>' : '';
    return (
      '<article class="card" data-id="' + esc(m.id) + '" tabindex="0" role="button">' +
      (url ? '<img loading="lazy" src="' + esc(url) + '" alt="' + esc(title) + ' 包装盒照片">' : '<div class="no-photo">无照片</div>') +
      '<div class="card-body">' +
      '<div class="card-title">' + esc(title) + '</div>' +
      '<div class="card-sub">' + esc(m.brand || '') + (subs ? ' · ' + esc(subs) : '') + '</div>' +
      '<div class="card-tags">' + tags + special + '</div>' +
      '</div></article>'
    );
  }

  function render() {
    const rows = filtered();
    renderStats(rows);
    $('list').innerHTML = rows.map(cardHtml).join('');
    const empty = $('empty');
    if (!rows.length) {
      empty.textContent = models.length ? '没有符合筛选条件的藏品。' : '还没有藏品。登录后点「新增藏品」开始记录。';
      empty.hidden = false;
    } else {
      empty.hidden = true;
    }
  }

  // ---------- 详情 ----------
  function openDetail(id) {
    const m = models.find((x) => x.id === id);
    if (!m) return;
    current = m;
    const url = store.photoUrl(m);
    const fields = [
      ['收藏编号', serial(m.seq)],
      ['类别', categoryName(m.category)],
      ['比例', m.scale],
      ['厂商', m.brand],
      ['机型', m.aircraft_type],
      ['航司 / 运营方', m.operator],
      ['注册号', m.registration],
      ['涂装', m.livery + (m.special_livery ? '（特殊涂装）' : '')],
      ['货号', m.item_no],
      ['备注', m.note]
    ].filter((f) => f[1]);

    const rows = fields.map((f) => '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>').join('');
    $('detail-body').innerHTML =
      '<h2 class="detail-title">' + esc(m.aircraft_type || m.brand || '未命名') + '</h2>' +
      (url ? '<img src="' + esc(url) + '" alt="包装盒照片">' : '') +
      '<dl class="detail-grid">' + rows + '</dl>' +
      (m.story ? '<div><div class="muted small">特殊价值与故事</div><div class="story">' + esc(m.story) + '</div></div>' : '');

    $('detail-edit').hidden = !canWrite;
    $('detail-delete').hidden = !canWrite;
    $('detail-dialog').showModal();
  }

  // ---------- 照片压缩 ----------
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('无法读取这张图片，请换一张。')); };
      img.src = url;
    });
  }

  function renderTo(img, maxSide, quality) {
    const w0 = img.naturalWidth || img.width;
    const h0 = img.naturalHeight || img.height;
    const scale = Math.min(1, maxSide / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * scale));
    const h = Math.max(1, Math.round(h0 * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) { resolve(null); return; }
        if (blob.type === 'image/webp') { resolve(blob); return; }
        // 浏览器不支持 WebP 编码时退回 JPEG
        canvas.toBlob((b2) => resolve(b2 || blob), 'image/jpeg', 0.82);
      }, 'image/webp', quality);
    });
  }

  async function compressPhoto(file) {
    if (!file.type || !file.type.startsWith('image/')) throw new Error('请选择图片文件。');
    if (file.size > 25 * 1024 * 1024) throw new Error('图片超过 25 MB，请先裁剪。');
    const img = await loadImage(file);
    const main = await renderTo(img, 1600, 0.8);
    const thumb = await renderTo(img, 480, 0.7);
    if (!main || !thumb) throw new Error('图片处理失败，请换一张。');
    const ext = main.type === 'image/webp' ? 'webp' : 'jpg';
    return { main: main, thumb: thumb, ext: ext };
  }

  function setPreview(url, hint) {
    $('form-photo-preview').innerHTML = url ? '<img src="' + esc(url) + '" alt="预览">' : '';
    $('form-photo-hint').textContent = hint || '';
  }

  // ---------- 新增 / 编辑 ----------
  function openForm(model) {
    pendingPhoto = null;
    $('form-title').textContent = model ? '编辑藏品' : '新增藏品';
    $('form-id').value = model ? model.id : '';
    fillCategorySelect($('form-category'), P.categories, '');
    $('form-category').value = model ? model.category : 'airliner';
    $('form-scale').value = model ? (model.scale || '') : '';
    $('form-brand').value = model ? (model.brand || '') : '';
    $('form-type').value = model ? (model.aircraft_type || '') : '';
    $('form-operator').value = model ? (model.operator || '') : '';
    $('form-registration').value = model ? (model.registration || '') : '';
    $('form-livery').value = model ? (model.livery || '') : '';
    $('form-item-no').value = model ? (model.item_no || '') : '';
    $('form-special').checked = Boolean(model && model.special_livery);
    $('form-story').value = model ? (model.story || '') : '';
    $('form-note').value = model ? (model.note || '') : '';
    $('form-photo').value = '';
    $('form-photo-clear').checked = false;
    const hasPhoto = Boolean(model && model.photo_path);
    $('form-photo-clear').parentElement.hidden = !hasPhoto;
    refreshFormPresets();
    setPreview(model ? store.photoUrl(model) : '', hasPhoto ? '当前照片如上。重新选择会替换它。' : '');
    $('form-dialog').showModal();
  }

  async function onPhotoChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) { pendingPhoto = null; return; }
    try {
      pendingPhoto = await compressPhoto(file);
      pendingPhoto.preview = URL.createObjectURL(pendingPhoto.main);
      $('form-photo-clear').checked = false;
      setPreview(pendingPhoto.preview,
        '原图 ' + kb(file.size) + ' → 压缩后 ' + kb(pendingPhoto.main.size) +
        '（缩略图 ' + kb(pendingPhoto.thumb.size) + '）。上传的是压缩版，不保存原图。');
    } catch (err) {
      pendingPhoto = null;
      e.target.value = '';
      setPreview('', '');
      toast(err.message, true);
    }
  }

  function readForm() {
    return {
      category: $('form-category').value,
      scale: $('form-scale').value.trim(),
      brand: $('form-brand').value.trim(),
      aircraft_type: $('form-type').value.trim() || null,
      operator: $('form-operator').value.trim() || null,
      registration: $('form-registration').value.trim() || null,
      livery: $('form-livery').value.trim() || null,
      item_no: $('form-item-no').value.trim() || null,
      special_livery: $('form-special').checked,
      story: $('form-story').value.trim() || null,
      note: $('form-note').value.trim() || null
    };
  }

  async function onSubmit(e) {
    e.preventDefault();
    const btn = $('form-submit');
    const id = $('form-id').value;
    const row = readForm();
    if (!row.scale || !row.brand) { toast('比例和厂商是必填项。', true); return; }

    btn.disabled = true;
    btn.textContent = '保存中…';
    try {
      if (!id) {
        const newId = window.PMA_UTILS.newId();
        if (pendingPhoto) {
          const up = await store.uploadPhoto(newId, pendingPhoto);
          row.photo_path = up.path;
          row.thumb_path = up.thumb;
        }
        row.id = newId;
        await store.insert(row);
        toast('已新增藏品');
      } else {
        const old = models.find((m) => m.id === id);
        const patch = Object.assign({}, row);
        if (pendingPhoto) {
          const up = await store.uploadPhoto(id, pendingPhoto);
          patch.photo_path = up.path;
          patch.thumb_path = up.thumb;
        } else if ($('form-photo-clear').checked) {
          patch.photo_path = null;
          patch.thumb_path = null;
        }
        await store.update(id, patch);
        if (old && (pendingPhoto || $('form-photo-clear').checked)) {
          await store.deletePhoto([old.photo_path, old.thumb_path]);
        }
        toast('已保存');
      }
      $('form-dialog').close();
      await load();
    } catch (err) {
      toast('保存失败：' + err.message, true);
    } finally {
      btn.disabled = false;
      btn.textContent = '保存';
    }
  }

  async function onDelete() {
    if (!current) return;
    if (!window.confirm('确定删除 ' + serial(current.seq) + '（' + (current.aircraft_type || current.brand) + '）？照片会一起删除。')) return;
    try {
      await store.remove(current.id);
      await store.deletePhoto([current.photo_path, current.thumb_path]);
      $('detail-dialog').close();
      current = null;
      await load();
      toast('已删除');
    } catch (err) {
      toast('删除失败：' + err.message, true);
    }
  }

  // ---------- 登录 ----------
  function updateAuthUI(session) {
    canWrite = store.mode === 'local' ? true : Boolean(session);
    $('mode-badge').hidden = false;
    $('mode-badge').textContent = store.mode === 'local' ? '本地演示模式' : '已连接 Supabase';
    $('btn-login').hidden = !(store.mode === 'supabase' && !session);
    $('btn-logout').hidden = !(store.mode === 'supabase' && session);
    $('user-email').hidden = !(session && session.user);
    if (session && session.user) $('user-email').textContent = session.user.email;
    $('btn-add').hidden = !canWrite;

    const banner = $('mode-banner');
    if (store.mode === 'local') {
      banner.hidden = false;
      banner.innerHTML = '本地演示模式：数据只保存在当前浏览器里，换设备就看不到。接入 Supabase 后在 <code>assets/config.js</code> 填两项配置即可。' +
        ' <button id="btn-clear-local" class="btn link">清空本地数据</button>';
      const b = $('btn-clear-local');
      if (b) b.addEventListener('click', () => {
        if (!window.confirm('清空本地演示数据？')) return;
        store.clearAll();
        load();
      });
    } else {
      banner.hidden = true;
    }
    $('footer-note').textContent = 'v1 · 个人收藏记录';
  }

  async function onLogin(e) {
    e.preventDefault();
    try {
      await store.signIn($('login-email').value.trim(), $('login-password').value);
      $('login-dialog').close();
      $('login-password').value = '';
      toast('已登录');
    } catch (err) {
      toast('登录失败：' + err.message, true);
    }
  }

  // ---------- 数据 ----------
  async function load() {
    try {
      models = await store.list();
      renderFilters();
      render();
    } catch (err) {
      showError('读取藏品失败：' + err.message);
    }
  }

  function exportJson() {
    const rows = models.map((m) => {
      const copy = Object.assign({}, m);
      // 本地模式的照片是内嵌数据，体积大，不导出
      if (String(copy.photo_path || '').startsWith('data:')) { copy.photo_path = null; copy.thumb_path = null; }
      return copy;
    });
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plane-model-archive-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- 初始化 ----------
  function bind() {
    ['f-q', 'f-category', 'f-scale', 'f-brand', 'f-special', 'f-sort'].forEach((id) => {
      $(id).addEventListener('input', render);
      $(id).addEventListener('change', render);
    });
    $('f-reset').addEventListener('click', () => {
      $('f-q').value = '';
      ['f-category', 'f-scale', 'f-brand'].forEach((id) => { $(id).value = ''; });
      $('f-special').checked = false;
      $('f-sort').value = 'seq-desc';
      render();
    });

    $('list').addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (card) openDetail(card.dataset.id);
    });
    $('list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.card');
      if (card) { e.preventDefault(); openDetail(card.dataset.id); }
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-close]');
      if (btn) $(btn.dataset.close).close();
    });

    $('btn-add').addEventListener('click', () => openForm(null));
    $('detail-edit').addEventListener('click', () => {
      const m = current;
      $('detail-dialog').close();
      if (m) openForm(m);
    });
    $('detail-delete').addEventListener('click', onDelete);
    $('form-category').addEventListener('change', refreshFormPresets);
    $('form-photo').addEventListener('change', onPhotoChange);
    $('model-form').addEventListener('submit', onSubmit);
    $('btn-login').addEventListener('click', () => $('login-dialog').showModal());
    $('login-form').addEventListener('submit', onLogin);
    $('btn-logout').addEventListener('click', async () => {
      await store.signOut();
      toast('已退出');
    });
    $('btn-export').addEventListener('click', exportJson);
  }

  store.onAuthChange(updateAuthUI);
  bind();
  refreshFormPresets();
  load();
})();
