import struct, zlib, os

def write_png(path, w, h, pixels):
    def chunk(tag, data):
        crc = zlib.crc32(tag + data) & 0xffffffff
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', crc)
    rows = b''.join(b'\x00' + bytes(c for px in row for c in px) for row in pixels)
    with open(path, 'wb') as f:
        f.write(
            b'\x89PNG\r\n\x1a\n'
            + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(rows, 6))
            + chunk(b'IEND', b'')
        )

def make_pixels(size):
    BG  = (26, 30, 36)    # #1a1e24  dark shell
    GRN = (94, 155, 45)   # #5e9b2d  brand green
    LGN = (158, 202, 108) # lighter green accent
    r   = size // 5       # corner radius for rounded rect

    def in_rrect(x, y):
        if x < r and y < r:             return (x-r)**2+(y-r)**2 <= r*r
        if x >= size-r and y < r:       return (x-(size-r-1))**2+(y-r)**2 <= r*r
        if x < r and y >= size-r:       return (x-r)**2+(y-(size-r-1))**2 <= r*r
        if x >= size-r and y >= size-r: return (x-(size-r-1))**2+(y-(size-r-1))**2 <= r*r
        return True

    s  = size / 2.0
    r2 = (size * 0.36) ** 2   # outer green disc
    r3 = (size * 0.18) ** 2   # inner light accent disc

    rows = []
    for y in range(size):
        row = []
        for x in range(size):
            if not in_rrect(x, y):
                row.append(BG)
                continue
            dx = x - s
            dy = y - s
            d2 = dx*dx + dy*dy
            if d2 <= r3:
                row.append(LGN)
            elif d2 <= r2:
                row.append(GRN)
            else:
                row.append(BG)
        rows.append(row)
    return rows

os.makedirs('icons', exist_ok=True)
for sz in (192, 512):
    path = f'icons/icon-{sz}.png'
    write_png(path, sz, sz, make_pixels(sz))
    print(f'  Created {path}')
