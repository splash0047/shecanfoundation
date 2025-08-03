from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
import uuid
from datetime import datetime

load_dotenv()

app = FastAPI(title="She Can Foundation Intern Portal", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class User(BaseModel):
    id: str
    name: str
    email: str
    referral_code: str
    total_donations: float
    joined_date: str

class LoginRequest(BaseModel):
    email: str
    password: str

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class DashboardResponse(BaseModel):
    user: User
    recent_donations: List[dict]
    rewards: List[dict]

# Mock data - In production, this would come from MongoDB
MOCK_USERS = [
    {
        "id": "user1",
        "name": "Priya Sharma",
        "email": "priya@example.com",
        "referral_code": "PRIYA2025",
        "total_donations": 15750.00,
        "joined_date": "2025-01-15",
        "password": "password123"
    },
    {
        "id": "user2", 
        "name": "Rahul Kumar",
        "email": "rahul@example.com",
        "referral_code": "RAHUL2025",
        "total_donations": 12300.00,
        "joined_date": "2025-01-20",
        "password": "password123"
    },
    {
        "id": "user3",
        "name": "Anjali Patel",
        "email": "anjali@example.com", 
        "referral_code": "ANJALI2025",
        "total_donations": 18900.00,
        "joined_date": "2025-01-10",
        "password": "password123"
    }
]

MOCK_REWARDS = [
    {"id": "reward1", "title": "Compassion Badge", "description": "Raised ₹10,000+", "unlocked": True, "icon": "🏅"},
    {"id": "reward2", "title": "Hope Champion", "description": "Raised ₹15,000+", "unlocked": True, "icon": "🌟"},
    {"id": "reward3", "title": "Change Maker", "description": "Raised ₹20,000+", "unlocked": False, "icon": "👑"},
    {"id": "reward4", "title": "Impact Leader", "description": "Raised ₹50,000+", "unlocked": False, "icon": "🚀"}
]

@app.get("/")
async def root():
    return {"message": "She Can Foundation Intern Portal API"}

@app.post("/api/login")
async def login(request: LoginRequest):
    # Find user in mock data
    user = next((u for u in MOCK_USERS if u["email"] == request.email), None)
    if not user or user["password"] != request.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Remove password from response
    user_data = {k: v for k, v in user.items() if k != "password"}
    
    return {
        "message": "Login successful",
        "user": user_data,
        "token": f"fake_token_{user['id']}"  # In production, generate real JWT
    }

@app.post("/api/signup")
async def signup(request: SignupRequest):
    # Check if user already exists
    if any(u["email"] == request.email for u in MOCK_USERS):
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create new user
    new_user = {
        "id": str(uuid.uuid4()),
        "name": request.name,
        "email": request.email,
        "referral_code": f"{request.name.upper().replace(' ', '')}2025",
        "total_donations": 0.0,
        "joined_date": datetime.now().strftime("%Y-%m-%d"),
        "password": request.password
    }
    
    MOCK_USERS.append(new_user)
    
    # Remove password from response
    user_data = {k: v for k, v in new_user.items() if k != "password"}
    
    return {
        "message": "Signup successful",
        "user": user_data,
        "token": f"fake_token_{new_user['id']}"
    }

@app.get("/api/dashboard/{user_id}")
async def get_dashboard(user_id: str):
    # Find user
    user = next((u for u in MOCK_USERS if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Remove password from user data
    user_data = {k: v for k, v in user.items() if k != "password"}
    
    # Mock recent donations
    recent_donations = [
        {"id": "d1", "amount": 2500, "donor": "Anonymous", "date": "2025-07-30", "message": "Keep up the great work!"},
        {"id": "d2", "amount": 1800, "donor": "Ravi Singh", "date": "2025-07-28", "message": "Proud to support this cause"},
        {"id": "d3", "amount": 3200, "donor": "Meera Jain", "date": "2025-07-25", "message": "Every child deserves education"}
    ]
    
    # Filter unlocked rewards based on donation amount
    user_rewards = []
    for reward in MOCK_REWARDS:
        reward_copy = reward.copy()
        if reward["title"] == "Compassion Badge":
            reward_copy["unlocked"] = user["total_donations"] >= 10000
        elif reward["title"] == "Hope Champion":
            reward_copy["unlocked"] = user["total_donations"] >= 15000
        elif reward["title"] == "Change Maker":
            reward_copy["unlocked"] = user["total_donations"] >= 20000
        elif reward["title"] == "Impact Leader":
            reward_copy["unlocked"] = user["total_donations"] >= 50000
        user_rewards.append(reward_copy)
    
    return {
        "user": user_data,
        "recent_donations": recent_donations,
        "rewards": user_rewards
    }

@app.get("/api/leaderboard")
async def get_leaderboard():
    # Sort users by total donations (descending)
    leaderboard = sorted(
        [{k: v for k, v in user.items() if k != "password"} for user in MOCK_USERS],
        key=lambda x: x["total_donations"],
        reverse=True
    )
    
    # Add rank
    for i, user in enumerate(leaderboard):
        user["rank"] = i + 1
    
    return {"leaderboard": leaderboard}

@app.get("/api/stats")
async def get_stats():
    total_raised = sum(user["total_donations"] for user in MOCK_USERS)
    total_interns = len(MOCK_USERS)
    average_raised = total_raised / total_interns if total_interns > 0 else 0
    
    return {
        "total_raised": total_raised,
        "total_interns": total_interns,
        "average_raised": round(average_raised, 2),
        "impact_stats": {
            "children_helped": int(total_raised / 500),  # Assuming ₹500 helps one child
            "meals_provided": int(total_raised / 50),    # Assuming ₹50 provides one meal
            "families_supported": int(total_raised / 2000) # Assuming ₹2000 supports one family
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)