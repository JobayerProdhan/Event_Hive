import dotenv from 'dotenv' 
dotenv.config();
export const env = {
     DATABASE_URL: process.env.DATABASE_URL as string,
     PORT: 3750
}

