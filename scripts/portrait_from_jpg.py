"""Figma generate_image가 준 JPEG 초상화 → 512×512 투명 배경 PNG.

Figma는 JPEG만 내보내 알파가 없으므로, 생성할 때 배경을 순수 자홍색 #FF00FF로 받고 여기서 지운다(크로마키).
인물에는 자홍색을 쓰지 않게 프롬프트에 적는다. 남색처럼 머리카락과 가까운 배경색은 함께 지워지므로 쓰지 않는다.
1. 최근접 보간으로 512 축소
2. 가장자리에서 이어진 자홍색 영역과 안쪽의 진한 자홍색을 투명으로, 그 경계의 분홍 번짐(JPEG)도 지움
3. 남은 인물만으로 색 수 줄이기(JPEG 얼룩 제거)

  python scripts/portrait_from_jpg.py raw.jpg prototype/game-demo/assets/portraits/<id>.png [색 수=20]
"""
import sys
from collections import deque

from PIL import Image

N = 512
magenta = lambda p: min(p[0], p[2]) - p[1]  # 자홍색일수록 큼(R·B는 높고 G는 낮음)
KEY, FRINGE = 90, 40  # 배경으로 볼 자홍도, 투명 영역 옆 번짐으로 볼 자홍도


def main(src: str, dst: str, colors: int = 20) -> None:
    rgb = Image.open(src).convert("RGB").resize((N, N), Image.NEAREST)
    px = rgb.load()
    clear = set()
    todo = deque([(x, y) for x in range(N) for y in (0, N - 1)] + [(x, y) for y in range(N) for x in (0, N - 1)])
    while todo:
        x, y = todo.popleft()
        if (x, y) in clear or not (0 <= x < N and 0 <= y < N) or magenta(px[x, y]) < KEY:
            continue
        clear.add((x, y))
        todo.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # 가장자리와 이어지지 않은 배경(칼과 팔 사이 등): 진한 자홍색은 인물에 쓰지 않으므로 그대로 지운다
    clear |= {(x, y) for y in range(N) for x in range(N) if magenta(px[x, y]) >= KEY + 30}
    for _ in range(2):  # 번짐은 경계에서 두 겹까지만
        clear |= {(x + dx, y + dy) for x, y in clear for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                  if 0 <= x + dx < N and 0 <= y + dy < N and magenta(px[x + dx, y + dy]) >= FRINGE}
    for p in clear:  # 팔레트가 배경색을 고르지 않도록 지울 곳은 검정으로 채우고 색을 줄인다
        px[p] = (0, 0, 0)
    q = rgb.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGBA")
    qp = q.load()
    for p in clear:
        qp[p] = (0, 0, 0, 0)
    left = sum(1 for y in range(N) for x in range(N) if qp[x, y][3] and magenta(qp[x, y]) >= KEY)
    q.save(dst, optimize=True)
    corners = [qp[p][3] for p in [(0, 0), (N - 1, 0), (0, N - 1), (N - 1, N - 1)]]
    print(f"{dst}: corner alpha {corners}, transparent {len(clear) / N / N:.0%}, magenta left {left}px")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 20)
