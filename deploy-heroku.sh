#!/bin/bash

required_vars=(
  MONGO_URI
  JWT_SECRET
  STRIPE_SECRET_KEY
  PAYPAL_CLIENT_ID
  PAYPAL_CLIENT_SECRET
  MPESA_CONSUMER_KEY
  MPESA_CONSUMER_SECRET
  MPESA_PASSKEY
  NETLIFY_AUTH_TOKEN
  REACT_APP_GOOGLE_MAPS_API_KEY
)

for var in "${required_vars[@]}"; do
  if [[ -z "${!var:-}" ]]; then
    echo "Missing required environment variable: $var" >&2
    exit 1
  fi
done

# Ensure Heroku CLI is installed and logged in
heroku login

# Set the app name with a unique identifier based on the current timestamp
APP_NAME="wanderwings-backend-$(date +%s)"

# Create a new Heroku app with the unique name
heroku create "$APP_NAME"

# Set environment variables
heroku config:set PORT=5000
heroku config:set "MONGO_URI=$MONGO_URI"
heroku config:set "JWT_SECRET=$JWT_SECRET"
heroku config:set "STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY"
heroku config:set REDIS_HOST=127.0.0.1
heroku config:set REDIS_PORT=6379
heroku config:set "PAYPAL_CLIENT_ID=$PAYPAL_CLIENT_ID"
heroku config:set "PAYPAL_CLIENT_SECRET=$PAYPAL_CLIENT_SECRET"
heroku config:set "MPESA_CONSUMER_KEY=$MPESA_CONSUMER_KEY"
heroku config:set "MPESA_CONSUMER_SECRET=$MPESA_CONSUMER_SECRET"
heroku config:set MPESA_SHORTCODE=N/A
heroku config:set "MPESA_PASSKEY=$MPESA_PASSKEY"
heroku config:set "NETLIFY_AUTH_TOKEN=$NETLIFY_AUTH_TOKEN"
heroku config:set NETLIFY_SITE_ID=8863406b-e348-45d6-9664-3c54f39dffe6
heroku config:set "REACT_APP_GOOGLE_MAPS_API_KEY=$REACT_APP_GOOGLE_MAPS_API_KEY"
heroku config:set REACT_APP_API_URL=https://wanderwings.netlify.app

# Push the code to Heroku
git push heroku main

# Open the app in the browser
heroku open
