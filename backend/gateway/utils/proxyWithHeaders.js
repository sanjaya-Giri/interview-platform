import proxy from "express-http-proxy"



export const proxyWithHeaders =(serviceUrl, serviceName = "Service")=>{
    return proxy(
        serviceUrl,
        {
          proxyReqOptDecorator:(proxyReqOpts, srcReq) =>{
            if(srcReq.user){
                proxyReqOpts.headers["x-user-id"]=srcReq.user.userId
            }
            return proxyReqOpts

          },
          proxyReqBodyDecorator: (bodyContent, srcReq) => {
            return srcReq.body ? JSON.stringify(srcReq.body) : bodyContent
          },
          proxyErrorHandler: (err, res, next) => {
            console.error(`Proxy error to ${serviceName}:`, err.message)
            return res.status(503).json({
              success: false,
              message: `${serviceName} is starting up or temporarily unavailable. Please try again in a few seconds.`
            })
          }
        }

    )
}