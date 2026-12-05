#!/usr/bin/env node
/**
 * Script maestro para levantar los 8 servicios de EntradasYa v1
 * organizados en carpetas separadas: frontend/ y backend/
 * Uso: node start-all.js
 */
const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'auth',          relDir: 'backend/auth',          port: 3001, color: '\x1b[36m' },
  { name: 'events',        relDir: 'backend/events',        port: 3002, color: '\x1b[32m' },
  { name: 'orders',        relDir: 'backend/orders',        port: 3003, color: '\x1b[35m' },
  { name: 'payments',      relDir: 'backend/payments',      port: 3004, color: '\x1b[33m' },
  { name: 'tickets',       relDir: 'backend/tickets',       port: 3005, color: '\x1b[34m' },
  { name: 'notifications', relDir: 'backend/notifications', port: 3006, color: '\x1b[90m' },
  { name: 'checkin',       relDir: 'backend/checkin',       port: 3007, color: '\x1b[31m' },
  { name: 'web',           relDir: 'frontend/web',          port: 3000, color: '\x1b[92m' }
];

const children = [];

console.log('============================================================');
console.log('  Iniciando EntradasYa v1 (Frontend + 7 Microservicios Backend)');
console.log('============================================================');

services.forEach((svc) => {
  const svcDir = path.join(__dirname, svc.relDir);
  const child = spawn(process.execPath, ['server.js'], {
    cwd: svcDir,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      console.log(`${svc.color}[${svc.relDir.padEnd(21)}]\x1b[0m ${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      console.error(`${svc.color}[${svc.relDir.padEnd(21)} ERROR]\x1b[0m ${line}`);
    });
  });

  children.push(child);
});

setTimeout(() => {
  console.log('\n============================================================');
  console.log('  TODOS LOS SERVICIOS ESTAN CORRIENDO:');
  console.log('  -> Frontend Web: http://localhost:3000');
  console.log('  -> Presiona Ctrl + C para detener los 8 servicios.');
  console.log('============================================================\n');
}, 1200);

process.on('SIGINT', () => {
  console.log('\nDeteniendo los 8 servicios...');
  children.forEach((c) => c.kill());
  process.exit(0);
});
