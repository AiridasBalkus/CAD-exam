/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const snsMessage = JSON.parse(record.body);          // SNS envelope
    const order = JSON.parse(snsMessage.Message) as Order; // The actual order

    const item = { ...order, timeStamp: new Date().toString() };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
    console.log("Added order ", JSON.stringify(item));
  }
};