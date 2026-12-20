#!/usr/bin/env python3
"""校验归档或解压目录的逐文件 SHA-256 清单一致性。"""
import hashlib
import json
import os
import sys
import tarfile


def compute_sha256(stream):
    """按 1 MiB 分块流式计算文件句柄的 SHA-256 十六进制摘要。"""
    digest = hashlib.sha256()
    while True:
        chunk = stream.read(1 << 20)
        if not chunk:
            break
        digest.update(chunk)
    return digest.hexdigest()


def verify_target(mode, target_path, manifest_path):
    """对比 tar.gz 归档或目标目录的实际文件哈希与期望清单是否完全一致。"""
    with open(manifest_path, encoding="utf-8") as handle:
        expected = json.load(handle)

    if mode == "clean":
        for dirpath, _, filenames in os.walk(target_path):
            for name in filenames:
                full = os.path.join(dirpath, name)
                rel = os.path.relpath(full, target_path)
                if rel not in expected:
                    os.unlink(full)
        return

    actual = {}
    if mode == "tar":
        with tarfile.open(target_path, "r:gz") as archive:
            for member in archive.getmembers():
                if member.isfile():
                    extracted = archive.extractfile(member)
                    if extracted is not None:
                        actual[member.name] = compute_sha256(extracted)
    else:
        for dirpath, _, filenames in os.walk(target_path):
            for name in filenames:
                full = os.path.join(dirpath, name)
                rel = os.path.relpath(full, target_path)
                with open(full, "rb") as stream:
                    actual[rel] = compute_sha256(stream)

    mismatches = [k for k, v in expected.items() if actual.get(k) != v]
    unexpected = [k for k in actual if k not in expected]
    if mismatches or unexpected:
        print("VERIFY_FAILED", target_path, len(mismatches), len(unexpected), (mismatches + unexpected)[:10])
        sys.exit(1)
    print("VERIFY_OK", target_path, len(actual))


def main():
    """命令行入口：接收 mode、目标路径与清单路径并执行校验。"""
    if len(sys.argv) != 4:
        print("Usage: verify-manifest.py <tar|dir|clean> <target_path> <manifest_path>")
        sys.exit(2)
    verify_target(sys.argv[1], sys.argv[2], sys.argv[3])


if __name__ == "__main__":
    main()
