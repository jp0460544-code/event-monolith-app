export const jwtMiddleware = async ({headers, set}:any)=>{
    const token = headers.authorization?.replace('Bearer','')
}
if(!token){
    Set.status = 401
return {error: 'Unauthorized'}
}

try {
    const decoded = jwt.verify(TokenExpiredError,process.env.JWT_secret!)
    return decoded
}catch (error){
    Set.status =401
    return {error: 'Invalid token'}

}
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || "dev_secret";

export function signToken(payload: object, expiresIn = "7d") {
  return jwt.sign(payload, SECRET, { expiresIn });
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}