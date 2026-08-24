import axios from 'axios'
import api from './axios'

const n8nWebhookUrl = import.meta.env.VITE_ZIINA_N8N_WEBHOOK_URL?.trim()

// The Ziina bearer token must stay on the server. This endpoint is expected to
// proxy the request to https://api-v2.ziina.com/api/payment_intent.
export const createZiinaPaymentIntent = async (payload) => {
  // Direct n8n mode is useful while testing. Ziina's bearer token remains in
  // the n8n HTTP Request credential and is never sent to this frontend.
  const response = n8nWebhookUrl
    ? await axios.post(n8nWebhookUrl, payload, { timeout: 15000 })
    : await api.post('/v1/payments/ziina/payment-intent', payload)
  return response.data?.data ?? response.data
}
