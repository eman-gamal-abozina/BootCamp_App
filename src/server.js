import {app} from "./app.js";
import { PORT } from "./config/service.js";
import { connectDB } from "./DB/connection.js";
const port=PORT || 3000
await connectDB()
app.listen(port,()=>{
    console.log(`server is running on ${port} `);
})