[Console]::OutputEncoding=[Text.Encoding]::UTF8
Set-Location D:\cut-video-fresh
function Show-Out($t){ "== $t" }
Show-Out 'margin bare'; .\auto-editor.exe lesson.mp4 --margin 0.1s,0.3s --preview | Select-String 'output:|Error'
Show-Out 'margin quoted'; .\auto-editor.exe lesson.mp4 --margin "0.1s,0.3s" --preview | Select-String 'output:|Error'
Show-Out 'cut bare'; .\auto-editor.exe lesson.mp4 --cut-out 25.8s,34.2s --preview | Select-String 'output:|Error'
Show-Out 'cut quoted'; .\auto-editor.exe lesson.mp4 --cut-out "25.8s,34.2s" -o lesson_v2.mp4 | Out-Null; .\auto-editor.exe lesson.mp4 --cut-out "25.8s,34.2s" --preview | Select-String 'output:|Error'
Show-Out 'noise'; .\auto-editor.exe noisy.mp4 --edit audio:6% --preview | Select-String 'output:|Error'
Show-Out 'screen'; .\auto-editor.exe screen.mp4 --edit motion:1% --margin "0.2s,1.5s" --preview | Select-String 'output:|Error'
Show-Out 'screen fast'; .\auto-editor.exe screen.mp4 --edit motion:1% --margin "0.2s,1.5s" --when-silent speed:4 -o screen_fast.mp4 | Out-Null
Show-Out 'keep'; .\auto-editor.exe lesson.mp4 --keep "15.5s,17.4s" --preview | Select-String 'output:|Error'
Show-Out 'tb'; .\auto-editor.exe lesson.mp4 -tb 30 --preview | Select-String 'output:|Error'
Show-Out 'premiere'; .\auto-editor.exe lesson.mp4 --export premiere | Out-Null
Show-Out 'resolve'; .\auto-editor.exe lesson.mp4 --export resolve | Out-Null
Show-Out 'fps list'; python .\auto-editor-cutlist\cutlist.py screen.mp4 --motion --margin "0.2s,1.5s" | Select-Object -First 1
Get-ChildItem -Name
