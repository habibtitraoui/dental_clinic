"""Encode recording chapters and concatenate them into a full MP4."""
import json, os, subprocess
from pathlib import Path
p=Path(__file__).resolve().parent
meta=json.loads((p/'raw/chapters.json').read_text())
ff=str(p/'.browser-cache/ffmpeg-1013/ffmpeg-linux')
main=json.loads((p/'raw/main-chapters.json').read_text())
chapters=main['chapters'][:10]+meta['chapters'][:2]
chapters[10]['end']=60.0
chapters[11]['start']=60.0
chapters[11]['end']=72.0
files=[]
for i,c in enumerate(chapters):
    out=p/'clips'/f"{c['name']}.mp4"
    start=0 if i==0 else c['start']
    duration=c['end']-start
    if os.getenv('ONLY_FINAL') and i < 10:
        files.append(out)
        continue
    print('Encoding',out.name,flush=True)
    vf='fps=30,scale=in_range=pc:out_range=tv,format=yuv420p'
    if i == 10:
        vf += ",drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='DEMONSTRATION - creneaux simules, aucune demande envoyee':fontcolor=white:fontsize=18:box=1:boxcolor=black@0.85:boxborderw=10:x=(w-text_w)/2:y=h-45"
    subprocess.run([ff,'-hide_banner','-loglevel','error','-y','-ss',str(start),'-i',(main['desktopVideo'] if i < 10 else meta['desktopVideo']),'-t',str(duration),'-an','-vf',vf,'-c:v','libx264','-preset','veryfast','-crf','27','-threads','2','-movflags','+faststart',str(out)],check=True)
    files.append(out)
out=p/'clips/13-mobile.mp4'
print('Encoding',out.name,flush=True)
subprocess.run([ff,'-hide_banner','-loglevel','error','-y','-i',meta['mobileVideo'],'-t','29','-an','-vf','fps=30,scale=-2:880:in_range=pc:out_range=tv,pad=1372:880:(ow-iw)/2:0:color=0x080d18,setsar=1,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','27','-threads','2','-movflags','+faststart',str(out)],check=True)
files.append(out)
manifest=p/'raw/concat.txt'
manifest.write_text(''.join("file '"+str(f)+"'\n" for f in files))
print('Combining full tutorial',flush=True)
subprocess.run([ff,'-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',str(p/'full-tutorial.mp4')],check=True)
print('Done',flush=True)
