import subprocess,sys
run=lambda *a: subprocess.run([sys.executable,"expenses.py",*a],cwd=sys.argv[1],capture_output=True,text=True,timeout=20,encoding="utf8",errors="replace")
a=run("add","12.50","lunch"); b=run("add","7.25","bus"); l=run("list"); t=run("total")
ok=a.returncode==b.returncode==0 and "lunch" in l.stdout and "bus" in l.stdout and "19.75" in t.stdout; print(l.stdout[-200:],t.stdout[-80:],a.stderr[-200:]); sys.exit(not ok)
