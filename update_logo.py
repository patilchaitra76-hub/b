import glob

files = glob.glob("*.html")

target_nav = '<a href="index.html" class="logo"><img src="img/stackly-logo.webp" alt="Stackly Logo" style="height: 50px; width: auto; vertical-align: middle; display: inline-block;"></a>'
replacement_nav = '<a href="index.html" class="logo"><img src="img/stackly-logo.webp" alt="Stackly Logo" style="height: 80px; width: auto; vertical-align: middle; display: inline-block;"></a>'

target_auth = '<a href="index.html" class="logo" style="display: flex; align-items: center; justify-content: center;"><img src="img/stackly-logo.webp" alt="Stackly Logo" style="height: 65px; width: auto; display: inline-block;"></a>'
replacement_auth = '<a href="index.html" class="logo" style="display: flex; align-items: center; justify-content: center;"><img src="img/stackly-logo.webp" alt="Stackly Logo" style="height: 100px; width: auto; display: inline-block;"></a>'

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    if target_nav in content:
        content = content.replace(target_nav, replacement_nav)
    if target_auth in content:
        content = content.replace(target_auth, replacement_auth)
        
    if content != original_content:
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {file}")
