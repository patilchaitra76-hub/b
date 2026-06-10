#!/usr/bin/env python3
import os
from PIL import Image
import re
from pathlib import Path

# Image formats to convert
image_extensions = ['.jpg', '.jpeg', '.png', '.gif']
img_dir = 'img'

# Convert images to WebP
print("Converting images to WebP format...")
for filename in os.listdir(img_dir):
    file_path = os.path.join(img_dir, filename)
    if os.path.isfile(file_path):
        ext = os.path.splitext(filename)[1].lower()
        
        if ext in image_extensions:
            try:
                # Open and convert image
                img = Image.open(file_path)
                # Convert RGBA to RGB for WebP if needed
                if img.mode in ('RGBA', 'LA', 'P'):
                    background = Image.new('RGB', img.size, (255, 255, 255))
                    background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                    img = background
                
                # Save as WebP
                base_name = os.path.splitext(filename)[0]
                webp_path = os.path.join(img_dir, f"{base_name}.webp")
                img.save(webp_path, 'WEBP', quality=85)
                print(f"✓ Converted: {filename} → {base_name}.webp")
                
                # Delete original file
                os.remove(file_path)
                print(f"  Deleted: {filename}")
            except Exception as e:
                print(f"✗ Error converting {filename}: {e}")

print("\nUpdating HTML files with new image references...")

# Get all HTML files
html_files = [f for f in os.listdir('.') if f.endswith('.html')]

for html_file in html_files:
    try:
        with open(html_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Replace image references
        for ext in image_extensions:
            # Pattern to match image references with the old extension
            ext_name = ext[1:]  # Remove the dot
            pattern = rf'(src|href)="([^"]*\.{ext_name})"'
            
            # Find all matches to report
            matches = re.findall(pattern, content)
            
            # Replace with .webp
            def replace_func(m):
                new_path = re.sub(rf"\.{ext_name}$", ".webp", m.group(2), flags=re.IGNORECASE)
                return f'{m.group(1)}="{new_path}"'
            
            content = re.sub(
                pattern,
                replace_func,
                content,
                flags=re.IGNORECASE
            )
        
        # Write back if content changed
        if content != original_content:
            with open(html_file, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✓ Updated: {html_file}")
        else:
            print(f"  No changes: {html_file}")
    except Exception as e:
        print(f"✗ Error updating {html_file}: {e}")

print("\n✓ Image conversion to WebP completed!")
