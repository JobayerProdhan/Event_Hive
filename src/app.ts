import express from 'express'
import cors from 'cors'
import auth_router from './modules/auth/auth.route.js'
import event_router from "./modules/event/event.route.js"
import booking_router from "./modules/booking/booking.router.js"
import { error_handle } from './middleware/error.middleware.js';


const app = express();

app.use(cors());
app.use(express.json());

// API ROUTES 
app.use("/api/v1/auth",auth_router);
app.use("/api/v1/events",event_router)
app.use("/api/v1/bookings", booking_router);

app.use(error_handle);

app.get("/",(_req,res) => {
    res.status(200).json({
        success:true,
        message:'Wellcome to EventHive API'
    })
});

app.use((_req,res)=>{
    res.status(404).json({
        success:false,
        message:"Route not found"
    })
})


export default app;

