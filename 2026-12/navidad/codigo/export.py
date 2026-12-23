import json, sys, subprocess, tl
pre=sys.argv[1]; names=['NAV_toma_camara','NAV_toma_camara02','NAV_toma_camara03','NAV_glitch']; cams=[]
import os
for n in names:
    p=f'out/{pre}_cam_{n}.json'
    if os.path.exists(p): cams+=json.load(open(p))
cams=sorted({c[0]:c for c in cams}.values()); k=[c[0] for c in cams]; a,b=int(round(tl.R0*30)),int(round(tl.EC*30)); assert k==list(range(a,b)),(len(k),k[0],k[-1],a,b)
tl.export('/home/claude/v5/src/nav3.json',cams)
open('/tmp/c.txt','w').write(''.join(f"file '/home/claude/nav3/out/{pre}_{n}.mp4'\n" for n in names))
subprocess.run('ffmpeg -y -v error -f concat -safe 0 -i /tmp/c.txt -c copy -movflags +faststart /home/claude/v5/public/nav3_plate.mp4',shell=True,check=True)
print(subprocess.run('ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames,duration,start_time -of csv=p=0 /home/claude/v5/public/nav3_plate.mp4',shell=True,capture_output=True,text=True).stdout.strip(),'expected',b-a)
