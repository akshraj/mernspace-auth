import fs from 'fs';
import path from 'path';
import rsaPemToJwk from 'rsa-pem-to-jwk';
 
const pem = fs.readFileSync('./certs/private.pem');
 
const jwk = rsaPemToJwk(pem, {use: 'sig'}, 'public');