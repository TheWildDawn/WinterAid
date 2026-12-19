
export const lambdaHandler = async (event) => {
  try {
    // Claims are supplied by API Gateway after JWT authorisation.
    const claims = event?.requestContext?.authorizer?.jwt?.claims;

    if (!claims?.sub) {
      return {
        statusCode: 401,
        headers: {
          "content-type": "application/json",
          "cache-control": "no-store"
        },
        body: JSON.stringify({
          success: false,
          message: "Authenticated identity not available."
        })
      };
    }

    const user = {
      cognitoSub: claims.sub,
      username: claims["cognito:username"] ?? null,
      tokenUse: claims.token_use ?? null
    };

    return {
      statusCode: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store"
      },
      body: JSON.stringify({
        success: true,
        message: "Identity verified successfully.",
        user
      })
    };

  } catch (error) {
    console.error("Me endpoint error:", error);

    return {
      statusCode: 500,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store"
      },
      body: JSON.stringify({
        success: false,
        message: "Internal server error."
      })
    };
  }
};
