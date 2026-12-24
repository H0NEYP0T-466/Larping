from pathlib import Path
root=Path('test-data/Example')
for i,name in enumerate(['Astronomy','Mycelium','Design','Research','Book notes','Daily','Field notes','Experiments','Projects','Travel','Garden','Archive']):
 p=root/name;p.mkdir(exist_ok=True,parents=True)
 for j in range(11+i*4):
  f=p/f'{name} {j}.md'
  if not f.exists():f.write_text(f'# {name} {j}\n\nA small **Markdown** example. [[Astronomy 1]] · [[Garden 3]]\n\n- [ ] Review #idea\n\n> A new beginning.\n')
