/* eslint-disable import/extensions, import/no-absolute-path */
import { DynamoDBStreamHandler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: DynamoDBStreamHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
   if (record.eventName !== "INSERT" || !record.dynamodb?.NewImage) continue;

    const order = unmarshall(record.dynamodb.NewImage as any) as Order;
    const { eventId, quantity } = order.detail;

    await ddbDocClient.send(
      new UpdateCommand({
        TableName: process.env.TABLE_NAME,
        Key: { id: eventId },
        UpdateExpression:
        "Set ticketsSold = if_not_exists(ticketsSold, :zero) + :qty",
        ExpressionAttributeValues: {
          ":zero": 0,
          ":qty": quantity,
        },
      })
    );
    console.log(`Event ${eventId}: ticketsSold += ${quantity}`);
  }
};
