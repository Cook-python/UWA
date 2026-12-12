const tag = document.currentScript;
const app = document.getElementById('app');
const cover = document.getElementById('screen');
const say = (t) => { cover.textContent = t; };

const serverAddress = async () => {
  const q = new URLSearchParams(location.search).get('server');
  if (q) return q.trim();
  const res = await fetch('../server.txt?t=' + Date.now(), {cache: 'no-store'});
  return res.ok ? (await res.text()).trim() : '';
};

const run = async () => {
  const s = new Scaffolding.Scaffolding();
  s.setup();
  s.appendTo(app);
  s.setExtensionSecurityManager({
    getSandboxMode: () => 'unsandboxed',
    canLoadExtensionFromProject: () => true
  });
  if (s.vm.runtime.setEnforcePrivacy) s.vm.runtime.setEnforcePrivacy(false);
  s.setUsername('player' + Math.floor(100000 + Math.random() * 900000));

  const host = await serverAddress();
  if (/^wss?:\/\/\S+$/.test(host)) {
    s.addCloudProvider(new Scaffolding.Cloud.WebSocketProvider(host, tag.dataset.room));
  } else {
    console.warn('server.txt にサーバーのアドレスがありません');
  }

  const res = await fetch(tag.dataset.sb3, {cache: 'no-store'});
  if (!res.ok) throw new Error(tag.dataset.sb3 + ' が読めません');
  await s.loadProject(await res.arrayBuffer());

  say('クリックでスタート');
  cover.classList.add('ready');
  cover.addEventListener('click', () => {
    cover.hidden = true;
    s.start();
  }, {once: true});
};

run().catch((e) => {
  say('読み込みに失敗しました：' + e.message);
  console.error(e);
});
