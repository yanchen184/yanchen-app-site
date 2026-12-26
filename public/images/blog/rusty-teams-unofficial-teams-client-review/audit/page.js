const $ = (selector) => document.querySelector(selector);
const GRAPH_LABEL = { yes: '可以', partly: '部分可以', no: '不能', na: '已是 Graph 發出的網址' };
const RW_LABEL = { R: '讀', W: '寫', 'R/W': '讀寫', '-': '－' };

$('#facts').innerHTML = FACTS.map((fact) =>
  `<label class="check"><input type="checkbox" value="${fact.id}" ${fact.on ? 'checked' : ''}><span>${fact.label}</span></label>`).join('');
const refreshMail = () => {
  $('#mail').value = buildMail([...document.querySelectorAll('#facts input:checked')].map((box) => box.value));
  $('#done').textContent = '';
};
$('#facts').addEventListener('change', refreshMail);
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('#mail').value);
    $('#done').textContent = '已複製';
  } catch {
    $('#mail').select();
    $('#done').textContent = '瀏覽器不允許自動複製，文字已選取，請按 Ctrl+C';
  }
});
refreshMail();

const cell = (text, className) => Object.assign(document.createElement('td'), { textContent: text, className: className ?? '' });
const row = (item) => {
  const line = document.createElement('tr');
  line.append(cell(item.service), cell(item.method), cell(item.path, 'p'), cell(item.use, 'u'),
    cell(RW_LABEL[item.rw], item.rw.includes('W') ? 'w' : ''), cell(GRAPH_LABEL[item.graph]));
  return line;
};
const matches = (item, { service, rw, graph, text }) =>
  (!service || item.service === service)
  && (!rw || (rw === 'W' ? item.rw.includes('W') : item.rw === 'R'))
  && (!graph || item.graph === graph)
  && (!text || `${item.path} ${item.use}`.toLowerCase().includes(text));

fetch('endpoints.json').then((response) => {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}).then(({ endpoints }) => {
  const services = [...new Set(endpoints.map((item) => item.service))];
  $('#svc').append(new Option('全部', ''), ...services.map((name) => new Option(name, name)));
  const draw = () => {
    const filter = { service: $('#svc').value, rw: $('#rw').value, graph: $('#gr').value, text: $('#q').value.trim().toLowerCase() };
    const shown = endpoints.filter((item) => matches(item, filter));
    $('#rows').replaceChildren(...shown.map(row));
    $('#count').textContent = `顯示 ${shown.length} / ${endpoints.length} 個端點`;
  };
  document.querySelector('.bar').addEventListener('input', draw);
  draw();
}).catch((error) => { $('#count').textContent = `端點資料載入失敗：${error.message}`; });
