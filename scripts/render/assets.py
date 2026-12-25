"""Turns the rendered pets (animals.py) into the pictures the Safe Paws demo uses."""
import os
from PIL import Image
P = '../../public/pets'; os.makedirs(P, exist_ok=True)
for k in ('mocha', 'ulap', 'bantay', 'kahel', 'luna', 'pandan'): Image.open(f'work/pet_{k}.png').convert('RGB').save(f'{P}/{k}.webp', quality=82, method=6)
