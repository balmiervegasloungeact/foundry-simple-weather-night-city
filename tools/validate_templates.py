#!/usr/bin/env python3
"""Check that Handlebars block helpers in shipped templates are balanced."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
pattern=re.compile(r"{{~?\s*([#/])\s*(if|unless|each|with)\b[^}]*}}")
for template in (root/'templates').glob('*.hbs'):
    stack=[]
    text=template.read_text(encoding='utf-8')
    for match in pattern.finditer(text):
        line=text.count('\n',0,match.start())+1
        sign,name=match.group(1,2)
        if sign=='#':stack.append((name,line))
        elif not stack or stack[-1][0]!=name:
            raise SystemExit(f'{template.name}:{line}: unmatched closing {name}')
        else:stack.pop()
    if stack:raise SystemExit(f'{template.name}: unclosed blocks {stack}')
    print(f'{template.name}: balanced')
