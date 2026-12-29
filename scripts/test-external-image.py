import os
from pathlib import Path
import subprocess
import unittest


class ExternalImage(unittest.TestCase):
    def test_only_verified_digest_can_receive_a_release_tag(self):
        path = Path(__file__).resolve().parents[1] / "deploy/release-image.sh"
        branch = 'source "$1"\nvalidate_image_request\nprepare_image\n'
        digest = "sha256:" + "1" * 64
        revision = "a" * 40
        stub = '''set -eu
docker() {
    case "$1 $2" in
      "build --quiet") echo "build $*" >&2; echo "$ID" ;;
      "image inspect")
        if [[ $4 == '{{.Id}}' ]]; then echo "$TAGGED"; else echo "$ACTUAL"; fi ;;
      "image ls") echo "$EXISTING" ;;
      "image tag") echo "tag $3 $4" ;;
      *) echo unexpected; exit 99 ;;
    esac
}
'''
        for mode in ("absent", "bad_flag", "local", "both", "short", "wrong_tag",
                     "platform", "worker", "empty", "wrong", "mismatch", "collision", "conflict", "same", "ok"):
            with self.subTest(mode=mode):
                env = dict(os.environ, INNOPROG_PREBUILT_DIGEST="" if mode == "empty" else digest,
                           ID=digest, TAGGED=digest, build_context="/archive",
                           INNOPROG_ALLOW_LOCAL_BUILD="", ACTUAL=digest + " linux/amd64 " + revision,
                           EXISTING=digest if mode == "same" else "",
                           WEBSITE_BUILD_SSH_CONFIG="", RELEASE=revision, IMAGE="innoprog-website:" + revision)
                if mode in ("absent", "local", "bad_flag", "worker"):
                    del env["INNOPROG_PREBUILT_DIGEST"]
                if mode in ("local", "both"):
                    env["INNOPROG_ALLOW_LOCAL_BUILD"] = "1"
                if mode == "worker":
                    env["WEBSITE_BUILD_SSH_CONFIG"] = "old-config"
                if mode == "bad_flag":
                    env["INNOPROG_ALLOW_LOCAL_BUILD"] = "yes"
                if mode == "platform":
                    env["ACTUAL"] = digest + " linux/arm64 " + revision
                if mode == "short":
                    env["RELEASE"] = revision[:12]
                if mode == "wrong_tag":
                    env["TAGGED"] = "sha256:" + "2" * 64
                if mode == "wrong":
                    env["INNOPROG_PREBUILT_DIGEST"] = "bad-id"
                if mode == "mismatch":
                    env["ACTUAL"] = digest + " linux/amd64 " + "b" * 40
                if mode == "collision":
                    env["EXISTING"] = "sha256:" + "2" * 64
                if mode == "conflict":
                    env["WEBSITE_BUILD_SSH_CONFIG"] = "different"
                result = subprocess.run(["bash", "-c", stub + branch, "test", str(path)], env=env, text=True,
                                        capture_output=True, timeout=3)
                ok = mode in ("local", "same", "ok")
                self.assertEqual("build " in result.stderr, mode == "local", result.stderr)
                self.assertEqual(result.returncode == 0, ok, result.stderr)
                self.assertEqual(result.stdout.strip(), f"tag {digest} innoprog-website:{revision}" if mode in ("ok", "local", "wrong_tag") else "")


if __name__ == "__main__":
    unittest.main()
