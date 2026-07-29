import zipfile
import os

def safe_extract(zip_path, extract_dir):
    os.makedirs(extract_dir, exist_ok=True)
    with zipfile.ZipFile(zip_path) as zf:
        for member in zf.namelist():
            target_path = os.path.realpath(os.path.join(extract_dir, member))
            # Validate every extracted path against zip-slip / path-traversal
            if not target_path.startswith(os.path.realpath(extract_dir) + os.sep):
                raise ValueError(f"Blocked unsafe path in zip: {member}")
        zf.extractall(extract_dir)
