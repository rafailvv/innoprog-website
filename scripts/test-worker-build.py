"""Simulate worker preemption and invalid results without a Docker daemon."""
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "deploy/build-on-worker.sh"


class TestWorkerBuild(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.config = self.root / "config"
        self.config.touch()
        self.log = self.root / "log"
        self.rev = "a" * 40
        self.image = "website:" + self.rev
        for name, body in {
            "git": """case "$1" in
            rev-parse) echo "$REV";;
            ls-tree) echo "$FILE";;
            archive) echo context;;
            *) exit 99;; esac""",
            "ssh": """case "$*" in
            *'image save'*) echo archive; [ "$MODE" != interrupted ];;
            *) read -r context; test "$context" = context
               [ "$MODE" != preempted ] || exit 255
               if [ "$MODE" = invalid ]; then echo unexpected; else echo "$ID"; fi;;
            esac""",
            "sudo": """printf '{"config":{"digest":"%s"}}' "$CONFIG_ID" """,
            "docker": """echo "$*" >> "$LOG"
            case "$2" in
            load) read -r archive; test "$archive" = archive; echo "Loaded image ID: $LOCAL_ID";;
            inspect) echo "$LOCAL_ID linux/amd64 $ACTUAL";;
            ls) if [ "$MODE" = collision ]; then echo "$CONFIG_ID"; fi;;
            tag) :;;
            *) exit 98;; esac""",
        }.items():
            cmd = self.root / name
            cmd.write_text("#!/bin/sh\nset -eu\n" + body)
            cmd.chmod(0o700)

    def test_only_complete_verified_image_can_be_tagged(self):
        for mode in ("collision", "preempted", "interrupted", "invalid", "wrong", "private", "mismatch", "manifest", "ok"):
            with self.subTest(mode=mode):
                self.log.write_text("")
                config = "sha256:" + "f" * 64
                manifest = "sha256:" + "b" * 64
                env = dict(os.environ, PATH=f"{self.root}:/usr/bin:/bin", MODE=mode,
                           REV=self.rev, ID=config,
                           LOCAL_ID=manifest if mode in ("manifest", "mismatch") else config,
                           CONFIG_ID=manifest if mode in ("collision", "mismatch") else config, LOG=str(self.log),
                           FILE="sub/.env.prod" if mode == "private" else "Dockerfile",
                           ACTUAL="b" * 40 if mode == "wrong" else self.rev)
                proc = subprocess.run(["bash", SCRIPT, self.rev, self.image, self.config],
                                      env=env, capture_output=True, timeout=5)
                self.assertEqual(proc.returncode == 0, mode in ("ok", "manifest"), proc.stderr)
                self.assertEqual("image tag " in self.log.read_text(), mode in ("ok", "manifest"))
                if mode in ("preempted", "invalid", "private"):
                    self.assertFalse(self.log.read_text())


if __name__ == "__main__":
    unittest.main()
