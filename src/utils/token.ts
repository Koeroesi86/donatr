import type {Jwt, JwtPayload} from "jsonwebtoken";
import jwt from "jsonwebtoken";
import type {Access} from "../types";
import getJwtSecret from "./getJwtSecret";

const secret = getJwtSecret();

export const serialize = async (access: Access): Promise<string> => {
  const result = await new Promise<string>((resolve, reject) => jwt.sign({
    access,
  }, secret, { algorithm: 'HS256', expiresIn: '7d' }, (err: Error | null, token?: string) => {
    if (err) {return reject(err);}
    resolve(token ?? '');
  }));
  return result;
};

interface AccessToken extends Jwt {
  payload: { access: Access } & JwtPayload
}
export const deserialize = async (token: string): Promise<Access> => {
  const decoded = await new Promise<AccessToken>((resolve, reject) =>
    jwt.verify(token, secret, { algorithms: ['HS256'], complete: true }, (err, d: AccessToken) => {
      if (err) {return reject(err);}
      resolve(d);
    })
  );
  return decoded.payload.access;
};
