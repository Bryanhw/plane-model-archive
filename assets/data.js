// 数据层：默认走 Supabase（Postgres + Storage），未配置时自动退到本地演示模式。
(function () {
  'use strict';

  const cfg = window.PMA_CONFIG || {};
  const BUCKET = cfg.PHOTO_BUCKET || 'box-photos';
  const hasSupabase = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const LS_KEY = 'pma.models.v1';

  function svgDataUrl(text) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">' +
      '<rect width="800" height="600" fill="#eceff3"/>' +
      '<rect x="60" y="150" width="680" height="300" rx="10" fill="#ffffff" stroke="#c9d1d9"/>' +
      '<text x="400" y="310" font-size="30" text-anchor="middle" fill="#6b7280" ' +
      'font-family="sans-serif">' + text + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function seed() {
    const now = new Date().toISOString();
    return [
      {
        id: 'demo-1', seq: 1, category: 'airliner', scale: '1:400', brand: 'GeminiJets',
        aircraft_type: 'A350-900', operator: '中国国航', registration: 'B-308C',
        livery: '标准涂装', special_livery: false, item_no: 'G2CCA001',
        story: '演示数据：接入 Supabase 后可以删除。', note: '',
        photo_path: svgDataUrl('包装盒照片示例'), thumb_path: '',
        created_at: now, updated_at: now
      },
      {
        id: 'demo-2', seq: 2, category: 'airliner', scale: '1:400', brand: 'NG Models',
        aircraft_type: 'A330-300', operator: '中国东方航空', registration: 'B-6083',
        livery: 'Snickers 彩绘', special_livery: true, item_no: '',
        story: '演示数据：特殊涂装会在卡片上打标签。', note: '',
        photo_path: '', thumb_path: '', created_at: now, updated_at: now
      },
      {
        id: 'demo-3', seq: 3, category: 'military', scale: '1:72', brand: 'Hobby Master',
        aircraft_type: 'F-16C', operator: '美国空军', registration: '',
        livery: '', special_livery: false, item_no: 'HA6401',
        story: '演示数据：军机的「航司」一栏填国家或部队。', note: '',
        photo_path: '', thumb_path: '', created_at: now, updated_at: now
      }
    ];
  }

  // ---------- 本地演示模式 ----------
  const local = {
    mode: 'local',
    canWrite: true,
    session: null,

    _read() {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        try { return JSON.parse(raw); } catch (e) { /* 数据损坏时回落到演示数据 */ }
      }
      const rows = seed();
      localStorage.setItem(LS_KEY, JSON.stringify(rows));
      return rows;
    },
    _write(rows) {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(rows));
      } catch (e) {
        throw new Error('浏览器存储已满（本地模式只适合试玩）。请接入 Supabase，或删除一些带照片的演示数据。');
      }
    },

    async list() { return this._read().slice().sort((a, b) => b.seq - a.seq); },

    async insert(row) {
      const rows = this._read();
      const seq = rows.reduce((m, r) => Math.max(m, r.seq || 0), 0) + 1;
      const now = new Date().toISOString();
      const rec = Object.assign({ id: cryptoRandomId(), seq: seq, created_at: now, updated_at: now }, row);
      rows.push(rec);
      this._write(rows);
      return rec;
    },

    async update(id, patch) {
      const rows = this._read();
      const i = rows.findIndex((r) => r.id === id);
      if (i < 0) throw new Error('记录不存在');
      rows[i] = Object.assign({}, rows[i], patch, { updated_at: new Date().toISOString() });
      this._write(rows);
      return rows[i];
    },

    async remove(id) {
      const rows = this._read().filter((r) => r.id !== id);
      this._write(rows);
    },

    async uploadPhoto(id, blob) {
      return { path: await blobToDataUrl(blob.main), thumb: await blobToDataUrl(blob.thumb) };
    },

    async deletePhoto() { /* 本地模式下照片随记录一起删除 */ },

    photoUrl(model, which) {
      const p = which === 'thumb' ? (model.thumb_path || model.photo_path) : model.photo_path;
      return p || '';
    },

    async signIn() { throw new Error('本地演示模式不需要登录'); },
    async signOut() {},
    onAuthChange(cb) { cb(null); },
    clearAll() { localStorage.removeItem(LS_KEY); }
  };

  // ---------- Supabase ----------
  function createRemote() {
    const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

    const remote = {
      mode: 'supabase',
      session: null,
      get canWrite() { return Boolean(this.session); },

      async list() {
        const { data, error } = await sb.from('models').select('*').order('seq', { ascending: false });
        if (error) throw error;
        return data || [];
      },

      async insert(row) {
        const { data, error } = await sb.from('models').insert(row).select().single();
        if (error) throw error;
        return data;
      },

      async update(id, patch) {
        const { data, error } = await sb.from('models').update(patch).eq('id', id).select().single();
        if (error) throw error;
        return data;
      },

      async remove(id) {
        const { error } = await sb.from('models').delete().eq('id', id);
        if (error) throw error;
      },

      async uploadPhoto(id, blob) {
        const ext = blob.ext;
        const mainPath = id + '.' + ext;
        const thumbPath = id + '-thumb.' + ext;
        const up = (path, file) => sb.storage.from(BUCKET).upload(path, file, {
          contentType: file.type, upsert: true, cacheControl: '31536000'
        });
        const a = await up(mainPath, blob.main);
        if (a.error) throw a.error;
        const b = await up(thumbPath, blob.thumb);
        if (b.error) throw b.error;
        return { path: mainPath, thumb: thumbPath };
      },

      async deletePhoto(paths) {
        const list = (paths || []).filter(Boolean);
        if (!list.length) return;
        const { error } = await sb.storage.from(BUCKET).remove(list);
        if (error) throw error;
      },

      photoUrl(model, which) {
        const p = which === 'thumb' ? (model.thumb_path || model.photo_path) : model.photo_path;
        if (!p) return '';
        return sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;
      },

      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email: email, password: password });
        if (error) throw error;
      },

      async signOut() { await sb.auth.signOut(); },

      onAuthChange(cb) {
        sb.auth.onAuthStateChange((_event, session) => {
          remote.session = session;
          cb(session);
        });
        sb.auth.getSession().then(({ data }) => {
          remote.session = data.session;
          cb(data.session);
        });
      }
    };
    return remote;
  }

  // ---------- 工具 ----------
  function cryptoRandomId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(new Error('读取图片失败'));
      fr.readAsDataURL(blob);
    });
  }

  window.PMA_STORE = hasSupabase ? createRemote() : local;
  window.PMA_UTILS = { newId: cryptoRandomId };
})();
