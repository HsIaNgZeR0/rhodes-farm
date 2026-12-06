# 依 PNG 的不透明內容建立顯示邊界；只量測，不修改官方原圖。
from pathlib import Path
from PIL import Image
import json
root = Path(__file__).resolve().parents[1]
metrics = {}
for path in sorted((root / 'assets/item').rglob('*.png')):
    with Image.open(path) as source:
        im = source.convert('RGBA')
        bounds = im.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox()
        if not bounds:
            continue
        opaque_furniture = im.getchannel('A').getextrema()[0] == 255 and (path.stem.startswith('furn_') or path.parent.name == 'fx')
        if opaque_furniture:
            # 官方家具截圖帶中性灰白底：用有色與深色輪廓估算物件，不把整張底板算成家具。
            from PIL import ImageChops
            channels = im.split()[:3]
            high = ImageChops.lighter(ImageChops.lighter(channels[0],channels[1]),channels[2])
            low = ImageChops.darker(ImageChops.darker(channels[0],channels[1]),channels[2])
            colored = ImageChops.subtract(high,low).point(lambda v: 255 if v > 20 else 0)
            dark = high.point(lambda v: 255 if v < 80 else 0)
            content = ImageChops.lighter(colored,dark).getbbox()
            if content:
                bounds = (max(0,content[0]-2), max(0,content[1]-2), min(im.width,content[2]+2), min(im.height,content[3]+2))
        x0, y0, x1, y1 = bounds
        side = max(im.size)
        scale = min(8, .8 * side / max(x1-x0, y1-y0))
        dx = -((x0+x1)/2-im.width/2)/side*scale*100
        dy = -((y0+y1)/2-im.height/2)/side*scale*100
        entry = [round(scale,5),round(dx,5),round(dy,5)]
        if opaque_furniture:
            entry.append([round(v,4) for v in [(0.5-im.height/side/2+y0/side)*100,(0.5-im.width/side/2+(im.width-x1)/side)*100,(0.5-im.height/side/2+(im.height-y1)/side)*100,(0.5-im.width/side/2+x0/side)*100]])
        metrics[path.relative_to(root / 'assets/item').with_suffix('').as_posix()] = entry
text = '// PNG 可見邊界，由 scripts/build-icon-metrics.py 產生；保留原圖比例與來源。\nexport const ICON_METRICS = ' + json.dumps(metrics, ensure_ascii=False, separators=(',',':')) + ';\n'
(root / 'js/icon-metrics.js').write_text(text, encoding='utf-8')
print(len(metrics))
