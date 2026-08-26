import redis from "../../shared/redis/redis.js"



export const isAuth = async (req,res,next) => {
    try {
        const authHeader = req.headers.authorization
        const sessionId = req.cookies?.session || (authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null) || req.headers["x-session-id"]

        if(!sessionId){
            return res.status(401).json({message:"Unauthorized"})
        }

        const session =await redis.get(`session:${sessionId}`)

        if(!session){
            return res.status(401).json({message:"Session Expired"})
        }

        req.user = JSON.parse(session);

        next();

    } catch (error) {
         return res.status(500).json({message:error.message});
    }
}