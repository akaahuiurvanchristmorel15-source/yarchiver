from pathlib import Path
import re

root = Path('resources/js/pages')
patterns = {
    'bg-[#0e0e0e]': 'bg-[var(--background)]',
    'bg-[#111]': 'bg-[var(--card)]',
    'bg-[#0a0a0a]': 'bg-[var(--input)]',
    'border-[#1e1e1e]': 'border-[var(--border)]',
    'border-[#2a2a2a]': 'border-[var(--border)]',
    'border-[#1a1a1a]': 'border-[var(--border)]',
    'text-[#f5f5f0]': 'text-[var(--foreground)]',
    'text-[#333]': 'text-[var(--foreground)]',
    'text-[#444]': 'text-[var(--muted-foreground)]',
    'text-[#555]': 'text-[var(--muted-foreground)]',
    'text-[#2a2a2a]': 'text-[var(--foreground)]',
    'text-[#888]': 'text-[var(--muted-foreground)]',
    'text-[#ccc]': 'text-[var(--muted-foreground)]',
    'bg-[#1a1a1a]': 'bg-[var(--border)]',
    'hover:bg-[#111]': 'hover:bg-[var(--muted)]',
    'border-[#2a0a0a]': 'border-[var(--border)]',
    'text-[#2a1010]': 'text-[var(--muted-foreground)]',
}
style_patterns = {
    r"color:\s*'#333'": "color: 'var(--foreground)'",
    r"color:\s*'#f5f5f0'": "color: 'var(--foreground)'",
    r"color:\s*'#1e1e1e'": "color: 'var(--border)'",
}

changed_files = []
for path in root.rglob('*.tsx'):
    text = path.read_text(encoding='utf-8')
    new_text = text
    for old, new in patterns.items():
        new_text = new_text.replace(old, new)
    for pat, sub in style_patterns.items():
        new_text = re.sub(pat, sub, new_text)
    if new_text != text:
        path.write_text(new_text, encoding='utf-8')
        changed_files.append(path)

print('changed:', len(changed_files))
for p in changed_files:
    print(p)
