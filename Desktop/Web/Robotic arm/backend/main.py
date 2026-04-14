from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Tuple, Dict, Any
from pathfinder import pathfinder
from kinematics import kinematics_solver

app = FastAPI(title="Robotic Arm 3D System API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PathRequest(BaseModel):
    start: List[int]
    target: List[int]

class KinematicsRequest(BaseModel):
    position: List[float] # [x, y, z]
    orientation: List[float] # [roll, pitch, yaw]

class AlgorithmResult(BaseModel):
    path: List[List[int]]
    visited: List[List[int]]
    cost: int
    execution_time: float

class CompareResponse(BaseModel):
    dijkstra: AlgorithmResult
    bellman_ford: AlgorithmResult
    obstacles: List[List[int]]
    grid_size: Dict[str, int]

@app.post("/compare-path", response_model=CompareResponse)
async def compare_path(request: PathRequest):
    # ... (existing code remains same)
    if len(request.start) != 3 or len(request.target) != 3:
        raise HTTPException(status_code=400, detail="Start and target must be [x, y, z] coordinates")
    
    start = tuple(request.start)
    target = tuple(request.target)
    
    if start[0] >= pathfinder.width or start[1] >= pathfinder.height or start[2] >= pathfinder.depth:
        raise HTTPException(status_code=400, detail="Start coordinates out of bounds")
    
    if target[0] >= pathfinder.width or target[1] >= pathfinder.height or target[2] >= pathfinder.depth:
        raise HTTPException(status_code=400, detail="Target coordinates out of bounds")

    dijkstra_res = pathfinder.dijkstra(start, target)
    bellman_res = pathfinder.bellman_ford(start, target)
    
    return CompareResponse(
        dijkstra=dijkstra_res,
        bellman_ford=bellman_res,
        obstacles=[list(o) for o in pathfinder.obstacles],
        grid_size={
            "width": pathfinder.width,
            "height": pathfinder.height,
            "depth": pathfinder.depth
        }
    )

@app.post("/calculate-kinematics")
async def calculate_kinematics(request: KinematicsRequest):
    try:
        dc_res = kinematics_solver.solve_dc(request.position, request.orientation)
        bf_res = kinematics_solver.solve_bruteforce(request.position)
        return {
            "dc": dc_res,
            "brute_force": bf_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/forward-kinematics")
async def forward_kinematics(joints: List[float]):
    try:
        pos = kinematics_solver.forward_kinematics(joints)
        return {"position": pos}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/config")
async def get_config():
    # ... (existing config)
    return {
        "width": pathfinder.width,
        "height": pathfinder.height,
        "depth": pathfinder.depth,
        "obstacles": [list(o) for o in pathfinder.obstacles]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
