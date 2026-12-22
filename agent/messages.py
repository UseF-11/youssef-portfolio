"""Shows the latest messages visitors sent Mini Youssef, newest first.

    .\\.venv\\Scripts\\python messages.py        the last 30
    .\\.venv\\Scripts\\python messages.py 100    the last 100
"""

import sys

from mini_youssef import config, history


def main() -> int:
    if not config.NEON_URL:
        print("Set NEON_DATABASE_URL in agent/.env first.")
        return 1
    rows = history.latest(int(sys.argv[1]) if len(sys.argv) > 1 else 30)
    for created_at, conversation, device, page, question, reply, answered_by in rows:
        print(f"{created_at.astimezone():%Y-%m-%d %H:%M}  chat {(conversation or '-')[:8]}  {device or '-'}  {page or '-'}  [{answered_by}]")
        print(f"  Visitor:      {question}")
        print(f"  Mini Youssef: {reply}\n")
    print(f"{len(rows)} messages")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # Arabic in the Windows terminal
    sys.exit(main())
