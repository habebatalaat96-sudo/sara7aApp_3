import { env } from "../../../config/index.js"

import jwt from 'jsonwebtoken'
import { UnauthorizedException } from "../utils/response/index.js"
import { decodeToken } from "../security/security.js"
import fs from "fs"

const publickey = fs.readFileSync("./public.key" , "utf-8")
export const auth = (req , res ,next)=>{


    let {authorization} = req.headers
    if(!authorization){
        UnauthorizedException("un authorized")
    }

let decoded = jwt.decode(authorization)

let decodedData = decodeToken(authorization,decoded)

req.userId = decodedData.id
next()
}