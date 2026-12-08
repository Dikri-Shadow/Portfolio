#!/usr/bin/env python3
import os
import subprocess
import sys

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import dynamic_credential_entry

PROJECT = "/home/hatch/workspace/portfolio-fix"
WRANGLER = "/home/hatch/workspace/kedatangan-code/node_modules/.bin/wrangler"


def main(argv):
    entry = dynamic_credential_entry("custom.cloudflare")
    env = dict(os.environ)
    env["CLOUDFLARE_API_TOKEN"] = str(entry["surrogate"]).strip()
    result = subprocess.run([WRANGLER] + argv, cwd=PROJECT, env=env)
    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
