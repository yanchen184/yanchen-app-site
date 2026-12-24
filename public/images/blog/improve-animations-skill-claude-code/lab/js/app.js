const $ = (id) => document.getElementById(id);
const toggle = (el, on) => el.classList.toggle('open', on);

$('open-drawer').onclick = () => toggle($('drawer'), true);
$('close-drawer').onclick = () => toggle($('drawer'), false);
$('open-side').onclick = () => toggle($('side'));
$('share-btn').onclick = () => toggle($('share'));
$('user-btn').onclick = () => toggle($('user-menu'));

$('open-modal').onclick = () => { toggle($('scrim'), true); $('name').focus(); };
$('close-modal').onclick = () => toggle($('scrim'), false);

// 指令列：全站最常用的入口，客服一天按上百次
addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'k') { e.preventDefault(); toggle($('palette')); $('palette-input').focus(); }
  if (e.key === 'Escape') { toggle($('palette'), false); toggle($('scrim'), false); }
  if (e.key === 'ArrowDown' && $('palette').classList.contains('open')) {
    const cmds = [...document.querySelectorAll('.cmd')];
    const i = cmds.findIndex((c) => c.classList.contains('on'));
    cmds[i].classList.remove('on');
    cmds[(i + 1) % cmds.length].classList.add('on');
  }
});

document.querySelectorAll('.tab').forEach((t) => {
  t.onclick = () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === t));
    document.querySelectorAll('.panel').forEach((p, i) => p.classList.toggle('on', i === Number(t.dataset.p)));
  };
});
document.querySelectorAll('.chip').forEach((c) => {
  c.onclick = () => document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === c));
});

const renderOrders = () => {
  $('orders').innerHTML = Array.from({ length: 30 }, (_, i) => `<li style="--i:${i}">訂單 #${1001 + i}</li>`).join('');
};
renderOrders();
$('load').onclick = () => {
  $('spinner').hidden = false;
  setTimeout(() => { $('spinner').hidden = true; renderOrders(); }, 400);
};

$('save').onclick = () => {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = '已儲存，點一下關閉';
  t.onclick = () => { t.classList.add('out'); t.addEventListener('animationend', () => t.remove()); };
  $('toasts').append(t);
};
