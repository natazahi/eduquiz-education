/**
 * middleware/response.js
 * Helper untuk format response JSON yang konsisten
 */

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function ok(res, data = {}, message = 'OK') {
  sendJSON(res, 200, { success: true, message, data });
}

function created(res, data = {}, message = 'Created') {
  sendJSON(res, 201, { success: true, message, data });
}

function badRequest(res, message = 'Bad Request') {
  sendJSON(res, 400, { success: false, message, data: null });
}

function notFound(res, message = 'Not Found') {
  sendJSON(res, 404, { success: false, message, data: null });
}

function unauthorized(res, message = 'Unauthorized') {
  sendJSON(res, 401, { success: false, message, data: null });
}

function serverError(res, message = 'Internal Server Error') {
  sendJSON(res, 500, { success: false, message, data: null });
}

module.exports = { ok, created, badRequest, notFound, unauthorized, serverError };
