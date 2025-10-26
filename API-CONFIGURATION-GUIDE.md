# API Configuration Locations in Client Codebase

## Main Configuration File
**File:** `client/src/config/api.js`
- **Purpose:** Central API configuration for all HTTP requests
- **Key Settings:**
  - `API_BASE_URL`: `process.env.REACT_APP_API_URL || 'http://localhost:5000'`
  - Timeout: 10 seconds
  - Automatic token injection via interceptors
  - Error handling for 401 responses

## Redux Slices Using Configured API
All Redux slices now use the configured `api` instance from `config/api.js`:

1. **`client/src/store/slices/authSlice.js`**
   - Login, Register, Load User, Update Profile, Change Password
   - Uses: `api.post()`, `api.get()`, `api.put()`

2. **`client/src/store/slices/cartSlice.js`**
   - Fetch Cart, Add to Cart, Update Cart, Remove from Cart
   - Uses: `api.get()`, `api.post()`, `api.put()`, `api.delete()`

3. **`client/src/store/slices/orderSlice.js`**
   - Fetch Orders, Fetch Order, Create Order
   - Uses: `api.get()`, `api.post()`

4. **`client/src/store/slices/reviewSlice.js`**
   - Fetch Reviews, Fetch Product Reviews, Create Review
   - Uses: `api.get()`, `api.post()`

## Direct Fetch Calls (Fixed)
**File:** `client/src/pages/ProfilePage.js`
- Avatar upload and default avatar setting
- Now uses: `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/...`

## Environment Variables
To override the default API URL, create a `.env` file in the client directory:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_CLIENT_URL=http://localhost:3000
```

## Server Configuration
**File:** `server/index.js`
- Server runs on port 5000 by default
- Can be overridden with `PORT` environment variable
- CORS configured to allow `http://localhost:3000` in development

## Key Points:
1. **All API calls now go to port 5000** (server port) instead of port 3000 (client port)
2. **Centralized configuration** in `config/api.js` makes it easy to change API endpoints
3. **Automatic token management** via axios interceptors
4. **Environment variable support** for different deployment environments
5. **Consistent error handling** across all API calls
