bin /root/v/vork
vork 0.9.5 (commit 875dffd202e87f449e62746dd76484ce0f17aa66; API v2)
Mem:              31           0          30           0           0          30
32
setup exit=0 sec=388.5 
first1 exit=0 sec=273.3 Rendered 1 frames in 273.113s; outputs: out/first.png exposure: 0% clipped, 0.3% near-black, mean 0.35 
first2 exit=0 sec=43.1 Rendered 1 frames in 42.876s; outputs: out/first_b.png exposure: 0% clipped, 0.3% near-black, mean 0.35 
recolor exit=0 sec=53.8 Rendered 1 frames in 53.630s; outputs: out/first_red.png exposure: 0% clipped, 0.4% near-black, mean 0.34 
toon exit=0 sec=267.7 Rendered 1 frames in 267.457s; outputs: out/toon.png exposure: 0% clipped, 0% near-black, mean 0.51 
bloom exit=0 sec=71.4 Rendered 1 frames in 71.278s; outputs: out/bloom.png exposure: 6.6% clipped, 0.5% near-black, mean 0.49 
rigid exit=0 sec=102.5 Rendered 1 frames in 102.348s; outputs: out/rigid.png exposure: 0% clipped, 0% near-black, mean 0.33 
gen exit=1 sec=0.5 RuntimeError: vork renderer not found: 'vork'. Install it with: 
campfire exit=5 sec=0.0 Error: load scene /root/sf/campfire.json: No such file or directory (os error 2) 
chimney exit=5 sec=0.0 Error: load scene /root/sf/chimney-smoke.json: No such file or directory (os error 2) 
== out/bloom.log
[71s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 71.278s; outputs: out/bloom.png
Sidecars: out/bloom.png.meta.json, out/bloom.png.timings.json
exposure: 6.6% clipped, 0.5% near-black, mean 0.49
== out/campfire.log
[0s] Render: loading scene
[0s] Render: loading scene; failed
Error: load scene /root/sf/campfire.json: No such file or directory (os error 2)
== out/chimney.log
[0s] Render: loading scene
[0s] Render: loading scene; failed
Error: load scene /root/sf/chimney-smoke.json: No such file or directory (os error 2)
== out/first1.log
[273s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 273.113s; outputs: out/first.png
Sidecars: out/first.png.meta.json, out/first.png.timings.json
exposure: 0% clipped, 0.3% near-black, mean 0.35
== out/first2.log
[43s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 42.876s; outputs: out/first_b.png
Sidecars: out/first_b.png.meta.json, out/first_b.png.timings.json
exposure: 0% clipped, 0.3% near-black, mean 0.35
== out/gen.log
    raise _missing(requested)
RuntimeError: vork renderer not found: 'vork'. Install it with:
npm install -g @voyager-so/vork
Or set VORK_BIN to the vork executable. Curl installer: https://github.com/voyager-so/vork#install
== out/recolor.log
[54s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 53.630s; outputs: out/first_red.png
Sidecars: out/first_red.png.meta.json, out/first_red.png.timings.json
exposure: 0% clipped, 0.4% near-black, mean 0.34
== out/rigid.log
[102s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 102.348s; outputs: out/rigid.png
Sidecars: out/rigid.png.meta.json, out/rigid.png.timings.json
exposure: 0% clipped, 0% near-black, mean 0.33
== out/setup.log
[385s] Setup: finishing driver pipelines and saving cache; shader jobs 86/86; driver pipelines 204/204 complete (discovered so far)
[385s] Setup: finishing driver pipelines and saving cache; shader jobs 86/86; driver pipelines 204/204 complete (discovered so far); done
Setup phases: device 2.632 s; tools 0.715 s; shaders/cache 384.277 s
Shader setup completed in 387.624 s
== out/toon.log
[267s] Render: writing files and reports 1/1 (100%); done
Rendered 1 frames in 267.457s; outputs: out/toon.png
Sidecars: out/toon.png.meta.json, out/toon.png.timings.json
exposure: 0% clipped, 0% near-black, mean 0.51
gen exit=0 sec=0.3 
hd exit=4 sec=5.8 Error: install scene ex/first-scene.json: camera evaluation metadata exceeds device limit: requested 331776000 bytes at 1920x1080 with 32 samples; limit max_storage_buffer_binding_size=134217728 bytes, max_buffer_size=2147483647 bytes (camera budget ceiling at this extent=1 samples); request at most 1 samples, or reduce the rendered resolution to 1221x686 or smaller; see vork help limits 
campfire exit=0 sec=325.2 Rendered 1 frames in 325.030s; outputs: out2/campfire.png exposure: 1.4% clipped, 18% near-black, mean 0.08 
chimney exit=0 sec=198.8 Rendered 1 frames in 198.638s; outputs: out2/chimney.png exposure: 0% clipped, 0% near-black, mean 0.12 
