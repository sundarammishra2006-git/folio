import subprocess
from pathlib import Path


FRONTEND_DIR = Path(__file__).parent / "frontend"


def main():
    subprocess.run("npm ci", cwd=FRONTEND_DIR, check=True, shell=True)
    subprocess.run("npm run build", cwd=FRONTEND_DIR, check=True, shell=True)


if __name__ == "__main__":
    main()
