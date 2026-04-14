import heapq
import time
from typing import List, Tuple, Dict, Set, Optional

class Pathfinder:
    def __init__(self, width=10, height=10, depth=5):
        self.width = width
        self.height = height
        self.depth = depth
        self.obstacles = set()
        self._add_default_obstacles()

    def _add_default_obstacles(self):
        # Create a wall at z=1
        for x in range(3, 7):
            for y in range(3, 7):
                self.obstacles.add((x, y, 1))
        
        # Create a vertical pillar
        for z in range(0, 4):
            self.obstacles.add((2, 2, z))

    def get_neighbors(self, x: int, y: int, z: int) -> List[Tuple[int, int, int]]:
        neighbors = []
        # 6-connected grid in 3D (X±1, Y±1, Z±1)
        for dx, dy, dz in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]:
            nx, ny, nz = x + dx, y + dy, z + dz
            if 0 <= nx < self.width and 0 <= ny < self.height and 0 <= nz < self.depth:
                if (nx, ny, nz) not in self.obstacles:
                    neighbors.append((nx, ny, nz))
        return neighbors

    def dijkstra(self, start: Tuple[int, int, int], target: Tuple[int, int, int]):
        print(f"Dijkstra: {start} -> {target}")
        start_time = time.time()
        queue = [(0, start)]
        distances = {start: 0}
        previous = {start: None}
        visited = set()

        while queue:
            (dist, current) = heapq.heappop(queue)

            if current in visited:
                continue
            visited.add(current)

            if current == target:
                break

            for neighbor in self.get_neighbors(*current):
                new_dist = dist + 1
                if new_dist < distances.get(neighbor, float('inf')):
                    distances[neighbor] = new_dist
                    previous[neighbor] = current
                    heapq.heappush(queue, (new_dist, neighbor))

        execution_time = (time.time() - start_time) * 1000  # ms
        path = self._reconstruct_path(previous, start, target)
        print(f"Dijkstra done: path length {len(path)}")
        
        return {
            "path": path,
            "visited": [list(v) for v in visited],
            "cost": distances.get(target, 0) if target in distances else 0,
            "execution_time": execution_time
        }

    def bellman_ford(self, start: Tuple[int, int, int], target: Tuple[int, int, int]):
        print(f"Bellman-Ford: {start} -> {target}")
        start_time = time.time()
        
        nodes = []
        for x in range(self.width):
            for y in range(self.height):
                for z in range(self.depth):
                    if (x, y, z) not in self.obstacles:
                        nodes.append((x, y, z))
        
        distances = {node: float('inf') for node in nodes}
        distances[start] = 0
        previous = {node: None for node in nodes}

        for _ in range(len(nodes) - 1):
            changed = False
            for u in nodes:
                if distances[u] == float('inf'):
                    continue
                for v in self.get_neighbors(*u):
                    if distances[u] + 1 < distances[v]:
                        distances[v] = distances[u] + 1
                        previous[v] = u
                        changed = True
            if not changed:
                break

        execution_time = (time.time() - start_time) * 1000  # ms
        path = self._reconstruct_path(previous, start, target)
        print(f"Bellman-Ford done: path length {len(path)}")
        
        visited = [list(node) for node, dist in distances.items() if dist != float('inf')]

        return {
            "path": path,
            "visited": visited,
            "cost": distances.get(target, 0) if distances.get(target) != float('inf') else 0,
            "execution_time": execution_time
        }

    def _reconstruct_path(self, previous: Dict, start: Tuple[int, int, int], target: Tuple[int, int, int]) -> List[List[int]]:
        if target not in previous:
            return []
        if target == start:
            return [list(start)]
        if previous[target] is None:
            return []

        path = []
        curr = target
        while curr:
            path.append(list(curr))
            if curr == start: break
            curr = previous[curr]
        
        if path[-1] != list(start):
            return []
            
        return path[::-1]

# Global instance
pathfinder = Pathfinder()
