# atlas.html -> 3d/atlas.webp
import base64,io,sys,json,re,pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]);R=pathlib.Path(__file__).resolve().parents[2]
K=json.loads(open(R/'src/texnika/klav.json').read())
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page();g.add_init_script(f"window.IPX=[334,20,439,954];window.LKX=[423,500,199];window.KLAV={json.dumps(K)};")
    g.goto(f'http://localhost:{P}/src/texnika/atlas.html');u=g.evaluate('chiz()');b.close()
i=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])));i.save(R/'3d/atlas.webp',quality=90,method=6,exact=True);print(i.size,(R/'3d/atlas.webp').stat().st_size//1024,'KB')
