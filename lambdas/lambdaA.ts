/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType, EventType } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    // this is the message data
    const eventData = JSON.parse(record.Sns.Message) as Event;
    // message attributes arrive as {Type, Value }
    const attrs = record.Sns.MessageAttributes;
    const venueType = attrs.venue_type?.Value as VenueType;
    const eventType = attrs.event_type?.Value as EventType;
        if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error(
        `Invalid event ${eventData.id}: Sport events cannot be held in a Theatre`
      );
    }

    const item: DBEventItem = { ...eventData, venueType, eventType };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
    console.log("Added event ", JSON.stringify(item));
  }
};