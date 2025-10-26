const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define log colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(logColors);

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'debug',
  levels: logLevels,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'shopHub-api' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
  ],
});

// If we're not in production, log to the console as well
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        let metaStr = '';
        if (Object.keys(meta).length > 0) {
          metaStr = `\n${JSON.stringify(meta, null, 2)}`;
        }
        return `${timestamp} [${level}]: ${message}${metaStr}`;
      })
    )
  }));
}

// Enhanced logging functions
class Logger {
  static logFunctionEntry(functionName, params = {}) {
    logger.debug(`🔵 ENTRY: ${functionName}`, {
      function: functionName,
      params: params,
      timestamp: new Date().toISOString()
    });
  }

  static logFunctionExit(functionName, result = {}) {
    logger.debug(`🟢 EXIT: ${functionName}`, {
      function: functionName,
      result: result,
      timestamp: new Date().toISOString()
    });
  }

  static logFunctionError(functionName, error, params = {}) {
    logger.error(`🔴 ERROR: ${functionName}`, {
      function: functionName,
      error: error.message,
      stack: error.stack,
      params: params,
      timestamp: new Date().toISOString()
    });
  }

  static logRouteEntry(method, route, params = {}) {
    logger.http(`🚀 ROUTE ENTRY: ${method} ${route}`, {
      method: method,
      route: route,
      params: params,
      timestamp: new Date().toISOString()
    });
  }

  static logRouteExit(method, route, statusCode, responseTime) {
    logger.http(`✅ ROUTE EXIT: ${method} ${route}`, {
      method: method,
      route: route,
      statusCode: statusCode,
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString()
    });
  }

  static logRouteError(method, route, error, params = {}) {
    logger.error(`❌ ROUTE ERROR: ${method} ${route}`, {
      method: method,
      route: route,
      error: error.message,
      stack: error.stack,
      params: params,
      timestamp: new Date().toISOString()
    });
  }

  static logDatabaseOperation(operation, table, params = {}) {
    logger.debug(`🗄️ DB OPERATION: ${operation} on ${table}`, {
      operation: operation,
      table: table,
      params: params,
      timestamp: new Date().toISOString()
    });
  }

  static logAuthentication(action, userId = null, success = true) {
    logger.info(`🔐 AUTH: ${action}`, {
      action: action,
      userId: userId,
      success: success,
      timestamp: new Date().toISOString()
    });
  }

  static logCartOperation(operation, userId, productId = null, quantity = null) {
    logger.info(`🛒 CART: ${operation}`, {
      operation: operation,
      userId: userId,
      productId: productId,
      quantity: quantity,
      timestamp: new Date().toISOString()
    });
  }

  static logPaymentOperation(operation, userId, amount = null, status = null) {
    logger.info(`💳 PAYMENT: ${operation}`, {
      operation: operation,
      userId: userId,
      amount: amount,
      status: status,
      timestamp: new Date().toISOString()
    });
  }

  static logFileUpload(operation, userId, filename = null, size = null) {
    logger.info(`📁 UPLOAD: ${operation}`, {
      operation: operation,
      userId: userId,
      filename: filename,
      size: size,
      timestamp: new Date().toISOString()
    });
  }

  static logMiddleware(middlewareName, action, params = {}) {
    logger.debug(`⚙️ MIDDLEWARE: ${middlewareName} - ${action}`, {
      middleware: middlewareName,
      action: action,
      params: params,
      timestamp: new Date().toISOString()
    });
  }
}

// Middleware for request logging
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  Logger.logRouteEntry(req.method, req.path, {
    query: req.query,
    body: req.body,
    headers: {
      'user-agent': req.get('User-Agent'),
      'content-type': req.get('Content-Type'),
      'authorization': req.get('Authorization') ? 'Bearer ***' : 'none'
    }
  });

  res.on('finish', () => {
    const duration = Date.now() - start;
    Logger.logRouteExit(req.method, req.path, res.statusCode, duration);
  });

  next();
};

// Error logging middleware
const errorLogger = (err, req, res, next) => {
  Logger.logRouteError(req.method, req.path, err, {
    query: req.query,
    body: req.body,
    headers: req.headers
  });
  
  next(err);
};

module.exports = {
  logger,
  Logger,
  requestLogger,
  errorLogger
};
