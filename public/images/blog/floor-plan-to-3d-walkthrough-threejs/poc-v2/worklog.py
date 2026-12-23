import json, sys, datetime, pathlib
p = pathlib.Path(__file__).with_name('worklog.json')
log = json.loads(p.read_text(encoding='utf8')) if p.exists() else []
log.append({'at': datetime.datetime.now().astimezone().isoformat(timespec='seconds'), 'step': sys.argv[1]})
p.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding='utf8')
