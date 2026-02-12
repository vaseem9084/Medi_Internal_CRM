import { SESClient } from "@aws-sdk/client-ses";




export const sesClient = new SESClient({
  region: process.env.AWS_REGION || "ap-south-1",
  // credentials: {
  //   accessKeyId: secrets.AWS_ACCESS_KEY_ID_APP,
  //   secretAccessKey: secrets.AWS_SECRET_ACCESS_KEY_APP,
  // },
});
