class KinematicsSolver:
    def __init__(self):
        # DH Parameters
        self.d1 = 0.5
        self.a2 = 0.5
        self.d4 = 0.5
        self.d6 = 0.2

    def forward_kinematics(self, joints: List[float]) -> Tuple[float, float, float]:
        """Calculates current (x, y, z) from joint angles."""
        t1, t2, t3, t4, t5, t6 = [np.radians(a) for a in joints]
        
        # Position of wrist center
        # In our simplified model:
        r = self.a2 * np.cos(t2) + self.d4 * np.cos(t2 + t3)
        wx = r * np.cos(t1)
        wy = r * np.sin(t1)
        wz = self.d1 + self.a2 * np.sin(t2) + self.d4 * np.sin(t2 + t3)
        
        # Full end effector (with d6 extension)
        # For simplicity in FK, we'll assume the wrist is straight for the "position only" FK demo
        return (float(wx), float(wy), float(wz))

    def solve_dc(self, target_pos: List[float], target_euler: List[float]) -> Dict:
        """Divide and Conquer Analytical IK."""
        start_time = time.time()
        # (Existing D&C logic I wrote before, optimized)
        px, py, pz = target_pos
        roll, pitch, yaw = [np.radians(a) for a in target_euler]
        R = self._euler_to_rotation_matrix(roll, pitch, yaw)
        wc = np.array([px, py, pz]) - self.d6 * R[:, 2]
        wx, wy, wz = wc
        
        theta1 = np.arctan2(wy, wx)
        r = np.sqrt(wx**2 + wy**2)
        s = wz - self.d1
        D = (r**2 + s**2 - self.a2**2 - self.d4**2) / (2 * self.a2 * self.d4)
        D = np.clip(D, -1, 1)
        theta3 = np.arctan2(np.sqrt(1 - D**2), D)
        theta2 = np.arctan2(s, r) - np.arctan2(self.d4 * np.sin(theta3), self.a2 + self.d4 * np.cos(theta3))

        R03 = self._get_r03(theta1, theta2, theta3)
        R36 = R03.T @ R
        theta5 = np.arccos(np.clip(R36[2, 2], -1, 1))
        theta4 = np.arctan2(R36[1, 2], R36[0, 2]) if np.abs(np.sin(theta5)) > 0.001 else 0
        theta6 = np.arctan2(R36[2, 1], -R36[2, 0]) if np.abs(np.sin(theta5)) > 0.001 else np.arctan2(-R36[0, 1], R36[0, 0])

        execution_time = (time.time() - start_time) * 1000
        return {
            "joints": [float(np.degrees(a)) for a in [theta1, theta2, theta3, theta4, theta5, theta6]],
            "execution_time": execution_time,
            "steps": 1,
            "complexity": "O(1) Analytical"
        }

    def solve_bruteforce(self, target_pos: List[float]) -> Dict:
        """Brute Force Search for Position (Search over θ1, θ2, θ3)."""
        start_time = time.time()
        tx, ty, tz = target_pos
        
        best_joints = [0, 0, 0, 0, 0, 0]
        min_error = float('inf')
        steps = 0
        
        # Resolution: 5 degrees per joint sweep
        for t1 in range(-180, 180, 10):
            for t2 in range(-90, 90, 10):
                for t3 in range(-135, 135, 10):
                    steps += 1
                    # Forward kinematics for this check
                    pos = self.forward_kinematics([t1, t2, t3, 0, 0, 0])
                    error = (pos[0]-tx)**2 + (pos[1]-ty)**2 + (pos[2]-tz)**2
                    if error < min_error:
                        min_error = error
                        best_joints = [t1, t2, t3, 0, 0, 0]
        
        execution_time = (time.time() - start_time) * 1000
        return {
            "joints": best_joints,
            "execution_time": execution_time,
            "steps": steps,
            "complexity": "O(N^3) Search"
        }

    def _euler_to_rotation_matrix(self, r, p, y):
        # (Same as before)
        Rx = np.array([[1, 0, 0], [0, np.cos(r), -np.sin(r)], [0, np.sin(r), np.cos(r)]])
        Ry = np.array([[np.cos(p), 0, np.sin(p)], [0, 1, 0], [-np.sin(p), 0, np.cos(p)]])
        Rz = np.array([[np.cos(y), -np.sin(y), 0], [np.sin(y), np.cos(y), 0], [0, 0, 1]])
        return Rz @ Ry @ Rx

    def _get_r03(self, t1, t2, t3):
        st1, ct1 = np.sin(t1), np.cos(t1)
        st23, ct23 = np.sin(t2 + t3), np.cos(t2 + t3)
        return np.array([
            [ct1 * ct23, -ct1 * st23, st1],
            [st1 * ct23, -st1 * st23, -ct1],
            [st23, ct23, 0]
        ])

kinematics_solver = KinematicsSolver()
