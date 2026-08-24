# Ziina HTTP Request for n8n

Import this cURL into the **HTTP Request** node. Replace `YOUR_ZIINA_TOKEN` or, preferably, store it in an n8n Header Auth credential.

```bash
curl --request POST \
  --url https://api-v2.ziina.com/api/payment_intent \
  --header 'Authorization: Bearer YOUR_ZIINA_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
    "amount": {{$json.body.amount}},
    "currency_code": "{{$json.body.currency_code}}",
    "message": "{{$json.body.message}}",
    "success_url": "{{$json.body.success_url}}",
    "cancel_url": "{{$json.body.cancel_url}}",
    "failure_url": "{{$json.body.failure_url}}",
    "test": {{$json.body.test}},
    "expiry": "{{$json.body.expiry}}",
    "allow_tips": {{$json.body.allow_tips}}
  }'
```

The workflow should be: **Webhook (POST)** → **HTTP Request** → **Respond to Webhook**. Return the HTTP Request node JSON unchanged so the frontend receives `redirect_url`.
