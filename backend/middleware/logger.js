/**
 * middleware/logger.js
 * Log setiap request ke console dengan warna
 */

const COLORS = {
  GET:    '\x1b[32m',  // hijau
  POST:   '\x1b[34m',  // biru
  PUT:    '\x1b[33m',  // kuning
  DELETE: '\x1b[31m',  // merah
  RESET:  '\x1b[0m',
  DIM:    '\x1b[2m',
};

function logger(req) {
  const color = COLORS[req.method] || COLORS.RESET;
  const time  = new Date().toLocaleTimeString('id-ID');
  console.log(`  ${COLORS.DIM}[${time}]${COLORS.RESET} ${color}${req.method}${COLORS.RESET} ${req.url}`);
}

module.exports = { logger };
