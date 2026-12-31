// 站点配置。接入 Supabase 时填下面两项，然后提交到仓库即可（anon key 本身是公开的，权限由 RLS 控制）。
// 两项都留空时，站点运行在「本地演示模式」：数据只保存在当前浏览器里，用来预览界面。
window.PMA_CONFIG = {
  SUPABASE_URL: '',      // 例：https://abcdefghijklm.supabase.co
  SUPABASE_ANON_KEY: '', // Project Settings → API → anon public key
  PHOTO_BUCKET: 'box-photos'
};
