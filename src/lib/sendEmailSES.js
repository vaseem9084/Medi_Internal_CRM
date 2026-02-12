// import { SendEmailCommand } from "@aws-sdk/client-ses";
// import { sesClient } from "./sesClient";

// export async function sendEmailSES({ to, subject, html }) {
//   const command = new SendEmailCommand({
//     Source: process.env.SES_FROM_EMAIL,
//     Destination: {
//       ToAddresses: Array.isArray(to) ? to : [to],
//     },
//     Message: {
//       Subject: { Data: subject, Charset: "UTF-8" },
//       Body: {
//         Html: { Data: html, Charset: "UTF-8" },
//       },
//     },
//   });

//   return await sesClient.send(command);
// }

import { SendEmailCommand } from "@aws-sdk/client-ses";
import { sesClient } from "./sesClient";

export async function sendEmailSES({ to, subject, html }) {
  try {
    const command = new SendEmailCommand({
      Source: process.env.SES_FROM_EMAIL,
      Destination: {
        ToAddresses: Array.isArray(to) ? to : [to],
      },
      Message: {
        Subject: { Data: subject, Charset: "UTF-8" },
        Body: {
          Html: { Data: html, Charset: "UTF-8" },
        },
      },
    });

    const response = await sesClient.send(command);

    console.log("SES Client credentials:", await sesClient.config.credentials());

    console.log("Email sent successfully:", response.MessageId);
    return response;
  } catch (error) {
    console.error("Error sending email via SES:", error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
}
