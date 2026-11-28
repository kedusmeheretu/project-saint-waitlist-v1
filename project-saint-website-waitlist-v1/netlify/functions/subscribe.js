const crypto = require("crypto");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { email } = JSON.parse(event.body || "{}");
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ ok: false, message: "Invalid email" }),
      };
    }

    const API_KEY = process.env.MAILCHIMP_NETLIFY_API_KEY;
    const AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID;
    const SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX;

    if (!API_KEY || !AUDIENCE_ID || !SERVER_PREFIX) {
      return {
        statusCode: 500,
        body: JSON.stringify({ ok: false, message: "Missing Mailchimp env vars" }),
      };
    }

    // subscriber_hash = MD5(lowercase(email))
    const hash = crypto.createHash("md5").update(cleanEmail).digest("hex");

    const url = `https://${SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${AUDIENCE_ID}/members/${hash}`;

    const resp = await fetch(url, {
      method: "PUT", // upsert
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Basic " + Buffer.from("anystring:" + API_KEY).toString("base64"),
      },
      body: JSON.stringify({
        email_address: cleanEmail,
        status_if_new: "subscribed",
        status: "subscribed", // converts pending -> subscribed too
      }),
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      const detail = (data && data.detail) || "Mailchimp error";
      return {
        statusCode: resp.status,
        body: JSON.stringify({ ok: false, message: detail }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true, message: "You're on the list. Early access soon." }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, message: "Server error" }),
    };
  }
};
