"""
Generate simple placeholder icon files using only standard library.
Creates minimal valid PNG files for Chrome extension icons.
"""

import struct
import zlib
import os

def create_simple_png(width, height, color_r, color_g, color_b, filename):
    """Create a simple solid color PNG file."""
    # PNG signature
    png_signature = b'\x89PNG\r\n\x1a\n'
    
    # Create IHDR chunk
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    ihdr_crc = zlib.crc32(b'IHDR' + ihdr_data) & 0xffffffff
    ihdr_chunk = struct.pack('>I', len(ihdr_data)) + b'IHDR' + ihdr_data + struct.pack('>I', ihdr_crc)
    
    # Create image data (solid color)
    # Each pixel: R, G, B
    row_data = bytes([color_r, color_g, color_b] * width)
    image_data = row_data * height
    
    # Compress image data
    compressed_data = zlib.compress(image_data)
    
    # Create IDAT chunk
    idat_crc = zlib.crc32(b'IDAT' + compressed_data) & 0xffffffff
    idat_chunk = struct.pack('>I', len(compressed_data)) + b'IDAT' + compressed_data + struct.pack('>I', idat_crc)
    
    # Create IEND chunk
    iend_crc = zlib.crc32(b'IEND') & 0xffffffff
    iend_chunk = struct.pack('>I', 0) + b'IEND' + struct.pack('>I', iend_crc)
    
    # Write PNG file
    with open(filename, 'wb') as f:
        f.write(png_signature)
        f.write(ihdr_chunk)
        f.write(idat_chunk)
        f.write(iend_chunk)
    
    print(f"Created {filename}")

def main():
    icons_dir = os.path.join(os.path.dirname(__file__), 'icons')
    os.makedirs(icons_dir, exist_ok=True)
    
    # Blue icons (Google Blue: 66, 133, 244)
    create_simple_png(16, 16, 66, 133, 244, os.path.join(icons_dir, 'icon16.png'))
    create_simple_png(48, 48, 66, 133, 244, os.path.join(icons_dir, 'icon48.png'))
    create_simple_png(128, 128, 66, 133, 244, os.path.join(icons_dir, 'icon128.png'))
    
    # Green active icon (Google Green: 52, 168, 83)
    create_simple_png(48, 48, 52, 168, 83, os.path.join(icons_dir, 'icon-active.png'))
    
    print("\nAll icons created successfully!")
    print(f"Icons saved to: {icons_dir}")

if __name__ == '__main__':
    main()
