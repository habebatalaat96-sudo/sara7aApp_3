import { generate_token, ProviderEnums, SuccessResponse, UnauthorizedException } from "../../common/index.js";
import { ConflictException, NotFoundException } from "../../common/utils/response/index.js";
import { userModel } from "../../database/index.js";
import { findOne, findById ,create } from "../../database/database.service.js";
import { hash, compare } from "bcrypt"
import jwt from 'jsonwebtoken'
import { generateHash, compareHash  } from "../../common/index.js";
import fs from "fs"
import { env } from "../../../config/index.js";
import {OAuth2Client} from 'google-auth-library';
import cloudinary from "../../common/utils/cloudinary.js";



const publickey = fs.readFileSync("./public.key")
const privatekey = fs.readFileSync("./private.key")


export const signup = async (req ,res,next) => {

    console.log(req.file);
    

    let { userName, email, password } = req.body

    let existUser = await findOne({ model: userModel, filter: { email } })
    if (existUser) {
        return ConflictException({ message: "user already exist" })
    }

    // const salt = await bcrypt.getSalt(+env.salt , "a")
    // let hashedPassword = await hash(password ,+ env.salt)
    // let hashedPassword = await argon2.hash(password)



    let arr = []
for (const file of req.file) {
     arr.push(file.path)
}

// const {secure_url , public_id} = await cloudinary.uploader.upload(req.file.path ,
// {    folder : "sara7aApp/user" ,
//     // public_id: "habeba" 
//     use_filename : true ,
//     unique_filename : false , // nfs el filename
//     resource_type :"image"
// })
    let hashedPassword = await generateHash(password)


    let addUser = await userModel.insertOne({
         userName, email, password:hashedPassword , 
         profilePicture : req.file.attachment.path ,
        //  coverPicture : req.files.attachments
        })
SuccessResponse({res , status : 201 , message : "success", data :addUser})}







export const login = async (data) => {

    let { email, password } = data
    //     let existUser = await userModel.findOne({email , password ,provider:ProviderEnums.System }).select("-password -_id")

    let existUser = await findOne({ model: userModel, filter: { email, provider: ProviderEnums.System } })
    if (existUser) {

       let token = generate_token(existUser)
        

        // const isMatched = await compare(password , existUser.password)
        // const isMatched = await argon2.verify(existUser.password , password)


        const isMatched = await compareHash(password, existUser.password)
        if (isMatched) {
            // let token = jwt.sign({id : existUser._id } , privatekey , {algorithm : 'RS256'})
          

            return { existUser, token }
        }
    }

    return NotFoundException({ message: "user not found" })
}



export const signupGoogle = async (data)=>{

const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
      idToken: data.idToken,
      audience: "123169390463-9tsj7urlbaatqlrf7fdgp8i2lu23vhmv.apps.googleusercontent.com",  
  });
  const payload = ticket.getPayload();
  console.log(payload);

  const {email , email_verified , name , picture} = payload

  let user = await findOne({model:userModel , filter: {email}})
  if(!user) {
    user = await create({
        model:userModel ,
        data:{
            email , 
            confirmed: email_verified,
            userName:name ,
            profilePicture : picture ,
            provider : ProviderEnums.Google
        }
    })
  }


}



export const getUserById = async (userId) => {


    let userData = await findById({ model: userModel, id: userId })
    return userData
}


export const refreshToken = async (token) => {

    let decode = decodeRefresh(token)

    let freshSignature = undefined
    let audience = undefined
    switch (existUser.role) {
        case "0":
            freshSignature = env.AdminRouteRefresh
            audience = "Admin"
            break

        default:
            freshSignature = env.UserRouteRefresh
            audience = "User"
            break
    }

    return { freshSignature }

}


export const shareProfile = async (req ,res,next) => {


    const {id} = req.params

    const user = await findById({ model: userModel, id, select :"-password" })

    if(!user){

        throw new Error("user not exist")
    }
    SuccessResponse({res , data: user})
}

export const updateProfile = async (req ,res,next) => {


    const {firstName ,lastName, gender} = req.body
    console.log(req.body);
    

    const user = await userModel.findByIdAndUpdate( req.userId , {firstName ,lastName, gender} , { new: true })

    if(!user){

        throw new Error("user not exist")
    }
    SuccessResponse({res , data: user})
}

export const updatePassword = async (req ,res,next) => {


    const {newPassword ,oldPassword} = req.body
    console.log(req.body);

    const user = await userModel.findById(req.userId)
    if(!user){
        throw new Error("user not found")
    }
    if(!compareHash(oldPassword , user.password)){
        throw new Error ("inValid old password")
    }
    
    const hash= await generateHash(newPassword)
 
    user.password = hash

    await user.save()
    SuccessResponse({res })
}