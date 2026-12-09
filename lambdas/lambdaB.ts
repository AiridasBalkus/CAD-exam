import { SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for(const record of event.Records) {
    const failure = JSON.parse(record.body);
    const snsRecord = failure.requestPayload?.Records?.[0].Sns;
    console.log("Invalid add event message: ",
      JSON.stringify({
        error: failure.responsePayload?.errorMessage,
        message: snsRecord?.Message,
        attributes: snsRecord?.MessageAttributes,
      })
    )
  }
};
