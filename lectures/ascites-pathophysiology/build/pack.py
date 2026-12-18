"""Keep one copy of each media asset shared by successive reveal slides."""
import hashlib
import os
import re
import sys
from zipfile import ZipFile, ZIP_DEFLATED

path = sys.argv[1]
seen, rename = {}, {}
with ZipFile(path) as source, ZipFile(path + '.tmp', 'w', ZIP_DEFLATED) as output:
    for name in source.namelist():
        if not name.startswith('ppt/media/') or name.endswith('/'):
            continue
        key = hashlib.sha256(source.read(name)).digest()
        original = seen.setdefault(key, name)
        if name != original:
            rename[name] = original
    for name in source.namelist():
        if name in rename:
            continue
        content = source.read(name)
        if name.endswith('.rels'):
            def target(m):
                path = 'ppt/' + m[1]
                return 'Target="../' + rename.get(path, path)[4:] + '"'
            content = re.sub(r'Target="\.\./(media/[^"]+)"',target,content.decode()).encode()
        output.writestr(name,content)
os.replace(path + '.tmp',path)

