"""
Generate placeholder icon files for the Chrome extension.
Run this script to create the required icon PNG files.
"""

from PIL import Image, ImageDraw
import os

def create_icon(size, filename, color, is_active=False):
    """Create a simple icon with the given size and color."""
    img = Image.new('RGBA', (size, size), color)
    draw = ImageDraw.Draw(img)
    
    if is_active:
        # Draw a checkmark for active state
        draw.line([size//4, size//2, size//2, size*3//4, size*3//4, size//4], 
                 fill=(255, 255, 255, 255), width=size//8)
    else:
        # Draw a simple hand silhouette
        center_x, center_y = size // 2, size // 2
        radius = size // 4
        
        # Palm
        draw.ellipse([center_x - radius, center_y - radius//2, 
                     center_x + radius, center_y + radius], 
                    fill=(255, 255, 255, 255))
        
        # Fingers
        finger_length = size // 3
        finger_width = size // 16
        
        for i in range(5):
            angle = (i - 2) * 0.3
            start_x = center_x + int(radius * 0.5 * (i - 2) * 0.3)
            start_y = center_y
            end_x = center_x + int(finger_length * (i - 2) * 0.3)
            end_y = center_y - finger_length
            
            draw.rectangle([start_x - finger_width//2, start_y,
                           end_x + finger_width//2, end_y],
                          fill=(255, 255, 255, 255))
    
    img.save(filename)
    print(f"Created {filename}")

def main():
    icons_dir = os.path.join(os.path.dirname(__file__), 'icons')
    os.makedirs(icons_dir, exist_ok=True)
    
    # Standard icons (blue)
    blue_color = (66, 133, 244, 255)  # Google Blue
    
    create_icon(16, os.path.join(icons_dir, 'icon16.png'), blue_color)
    create_icon(48, os.path.join(icons_dir, 'icon48.png'), blue_color)
    create_icon(128, os.path.join(icons_dir, 'icon128.png'), blue_color)
    
    # Active state icon (green)
    green_color = (52, 168, 83, 255)  # Google Green
    create_icon(48, os.path.join(icons_dir, 'icon-active.png'), green_color, is_active=True)
    
    print("\nAll icons created successfully!")
    print(f"Icons saved to: {icons_dir}")

if __name__ == '__main__':
    try:
        main()
    except ImportError:
        print("PIL/Pillow not installed. Install with: pip install Pillow")
        print("Or use any PNG images renamed to:")
        print("  - icons/icon16.png")
        print("  - icons/icon48.png")
        print("  - icons/icon128.png")
        print("  - icons/icon-active.png")
