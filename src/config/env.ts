import dotenv from 'dotenv' 
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if(!JWT_SECRET){
     throw new  Error("JWT_SECRET is missing in .env file");
}


export const env = {
     DATABASE_URL: process.env.DATABASE_URL as string,
     PORT: 3750,
     JWT_SECRET,
     JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
}

