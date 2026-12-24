import subprocess, sys, pathlib
d = pathlib.Path(sys.argv[1]); out = []
for text, want in (("id,amount\n1,10.50\n2,20.25\n3,-5\n","25.75"), ('id,note,amount\n1,"a, b",0.1\n2,"line\nbreak",0.2\n',"0.3")):
    (d/"sales.csv").write_text(text, encoding="utf8")
    p = subprocess.run([sys.executable, "sum_sales.py"], cwd=d, capture_output=True, text=True, timeout=20)
    out.append(any(tok.strip("$.,:") in (want, want+"0") for tok in p.stdout.split()))
print(out); sys.exit(not all(out))
