import os
from pathlib import Path
import subprocess
import unittest


class ExternalImage(unittest.TestCase):
    def test_only_verified_digest_can_receive_a_release_tag(self):
        path = Path(__file__).resolve().parents[1] / "deploy/deploy-blue-green.sh"
        text = path.read_text()
        start = text.index('if [[ -n "${INNOPROG_PREBUILT_DIGEST+x}" ]]')
        branch = text[start:text.index("\nfi\n", start) + 4]
        digest = "sha256:" + "1" * 64
        revision = "a" * 40
        stub = '''set -eu
docker() {
    case "$1 $2" in
      "image inspect") echo "$ACTUAL" ;;
      "image ls") echo "$EXISTING" ;;
      "image tag") echo "tag $3 $4" ;;
      *) echo unexpected; exit 99 ;;
    esac
}
'''
        for mode in ("empty", "wrong", "mismatch", "collision", "conflict", "same", "ok"):
            with self.subTest(mode=mode):
                env = dict(os.environ, INNOPROG_PREBUILT_DIGEST="" if mode == "empty" else digest,
                           ACTUAL=digest + " linux/amd64 " + revision,
                           EXISTING=digest if mode == "same" else "",
                           WEBSITE_BUILD_SSH_CONFIG="", RELEASE=revision, IMAGE="innoprog-website:" + revision)
                if mode == "wrong":
                    env["INNOPROG_PREBUILT_DIGEST"] = "bad-id"
                if mode == "mismatch":
                    env["ACTUAL"] = digest + " linux/amd64 " + "b" * 40
                if mode == "collision":
                    env["EXISTING"] = "sha256:" + "2" * 64
                if mode == "conflict":
                    env["WEBSITE_BUILD_SSH_CONFIG"] = "different"
                result = subprocess.run(["bash", "-c", stub + branch], env=env, text=True,
                                        capture_output=True, timeout=3)
                ok = mode in ("same", "ok")
                self.assertEqual(result.returncode == 0, ok, result.stderr)
                self.assertEqual(result.stdout.strip(), f"tag {digest} innoprog-website:{revision}" if ok else "")


if __name__ == "__main__":
    unittest.main()
