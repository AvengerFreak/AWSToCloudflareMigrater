export interface LegacyPreset {
  id: string;
  name: string;
  category: 'Storage' | 'Database' | 'Queues' | 'Express / Node.js';
  description: string;
  awsServices: string[];
  cloudflareEquivalents: string[];
  legacyCode: string;
  migratedCode: string;
  wranglerConfig: string;
  auditNotes: string[];
  coldStartGain: string;
  costSavingsPercent: number;
}

export const LEGACY_PRESETS: LegacyPreset[] = [
  {
    id: 'express-s3',
    name: 'Express.js API + AWS S3 File Upload',
    category: 'Storage',
    description: 'Legacy Express app uploading multi-part images to AWS S3 using @aws-sdk/client-s3.',
    awsServices: ['AWS S3', 'Express.js', 'Node.js fs module'],
    cloudflareEquivalents: ['Cloudflare R2 (Zero Egress)', 'Hono Web Framework', 'Web Streams API'],
    legacyCode: `const express = require('express');
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  }
});

// Upload endpoint
app.post('/api/upload', async (req, res) => {
  try {
    const { fileName, fileContent } = req.body;
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME || 'my-legacy-uploads',
      Key: fileName,
      Body: Buffer.from(fileContent, 'base64'),
      ContentType: 'image/png',
    });

    await s3.send(command);
    res.status(200).json({ success: true, url: \`https://s3.amazonaws.com/my-legacy-uploads/\${fileName}\` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Download endpoint
app.get('/api/files/:name', async (req, res) => {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: req.params.name,
  });
  const data = await s3.send(command);
  data.Body.pipe(res);
});

app.listen(3000, () => console.log('Legacy server running on port 3000'));`,
    migratedCode: `import { Hono } from 'hono';

interface Env {
  UPLOADS_BUCKET: R2Bucket;
}

const app = new Hono<{ Bindings: Env }>();

// Migrated Upload Endpoint -> Cloudflare R2
app.post('/api/upload', async (c) => {
  try {
    const { fileName, fileContent } = await c.req.json();
    const buffer = Uint8Array.from(atob(fileContent), char => char.charCodeAt(0));

    // Direct R2 Put - Zero Egress Fees!
    await c.env.UPLOADS_BUCKET.put(fileName, buffer, {
      httpMetadata: { contentType: 'image/png' },
    });

    return c.json({
      success: true,
      key: fileName,
      storage: 'Cloudflare R2',
      egressFee: '$0.00 (Zero Egress)',
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// Migrated Download Endpoint -> Cloudflare R2 Stream
app.get('/api/files/:name', async (c) => {
  const fileName = c.req.param('name');
  const object = await c.env.UPLOADS_BUCKET.get(fileName);

  if (!object) {
    return c.text('File Not Found', 404);
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);

  return new Response(object.body, { headers });
});

export default app;`,
    wranglerConfig: `{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "migrated-s3-app",
  "main": "src/index.ts",
  "compatibility_date": "2026-08-01",
  "r2_buckets": [
    {
      "binding": "UPLOADS_BUCKET",
      "bucket_name": "app-uploads"
    }
  ]
}`,
    auditNotes: [
      'Eliminated @aws-sdk/client-s3 dependency (~12MB bundled size savings)',
      'Replaced Express router with zero-overhead Hono router for V8 isolates',
      'Replaced Node.js Buffer with native Web API Uint8Array',
      'Saves 100% on S3 egress charges using Cloudflare R2',
    ],
    coldStartGain: '450ms Lambda Cold Start ➔ ~0ms Worker Edge Cold Start',
    costSavingsPercent: 82,
  },
  {
    id: 'lambda-dynamodb',
    name: 'AWS Lambda + DynamoDB CRUD Service',
    category: 'Database',
    description: 'Serverless Lambda function querying DynamoDB using DocumentClient.',
    awsServices: ['AWS Lambda', 'AWS DynamoDB', 'AWS IAM Roles'],
    cloudflareEquivalents: ['Cloudflare Worker ES Module', 'Cloudflare D1 (SQL at Edge)', 'Wrangler Secret Bindings'],
    legacyCode: `const AWS = require('aws-sdk');
const docClient = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const httpMethod = event.httpMethod;
  const tableName = process.env.TABLE_NAME || 'UsersTable';

  if (httpMethod === 'POST') {
    const user = JSON.parse(event.body);
    const params = {
      TableName: tableName,
      Item: {
        userId: user.id,
        name: user.name,
        email: user.email,
        createdAt: new Date().toISOString(),
      },
    };
    await docClient.put(params).promise();
    return {
      statusCode: 201,
      body: JSON.stringify({ message: 'User created', userId: user.id }),
    };
  }

  if (httpMethod === 'GET') {
    const userId = event.queryStringParameters.id;
    const params = {
      TableName: tableName,
      Key: { userId },
    };
    const data = await docClient.get(params).promise();
    return {
      statusCode: 200,
      body: JSON.stringify(data.Item || {}),
    };
  }

  return { statusCode: 405, body: 'Method Not Allowed' };
};`,
    migratedCode: `export interface Env {
  DB: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'POST') {
      const { id, name, email } = await request.json() as any;

      // Cloudflare D1 SQL Execution at Edge
      await env.DB.prepare(
        'INSERT INTO users (id, name, email, created_at) VALUES (?, ?, ?, ?)'
      ).bind(id, name, email, new Date().toISOString()).run();

      return Response.json({ message: 'User created in D1', userId: id }, { status: 201 });
    }

    if (request.method === 'GET') {
      const userId = url.searchParams.get('id');

      // Prepared Query Execution
      const user = await env.DB.prepare(
        'SELECT * FROM users WHERE id = ?'
      ).bind(userId).first();

      return Response.json(user || {});
    }

    return new Response('Method Not Allowed', { status: 405 });
  }
};`,
    wranglerConfig: `{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "migrated-dynamodb-app",
  "main": "src/index.ts",
  "compatibility_date": "2026-08-01",
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "users-db",
      "database_id": "00000000-0000-0000-0000-000000000000"
    }
  ]
}`,
    auditNotes: [
      'Replaced DynamoDB DocumentClient with Cloudflare D1 relational SQL database',
      'Converted AWS API Gateway JSON event schema to standard Web Request/Response',
      'Eliminated AWS IAM signature overhead for instant edge response',
    ],
    coldStartGain: '520ms Cold Start ➔ 0ms (Distributed globally across 300+ Cities)',
    costSavingsPercent: 75,
  },
  {
    id: 'sqs-consumer',
    name: 'AWS SQS Worker + Message Batch Processor',
    category: 'Queues',
    description: 'Node.js polling service consuming AWS SQS message queues and processing event batches.',
    awsServices: ['AWS SQS', 'AWS Lambda Event Source', 'Node.js Long Polling'],
    cloudflareEquivalents: ['Cloudflare Queues', 'Worker Queue Handler (async queue)', 'Cloudflare Workflows'],
    legacyCode: `const { SQSClient, ReceiveMessageCommand, DeleteMessageCommand } = require('@aws-sdk/client-sqs');
const sqs = new SQSClient({ region: 'us-east-1' });

async function pollQueue() {
  const receiveParams = {
    QueueUrl: process.env.SQS_QUEUE_URL,
    MaxNumberOfMessages: 10,
    WaitTimeSeconds: 20,
  };

  while (true) {
    const data = await sqs.send(new ReceiveMessageCommand(receiveParams));
    if (data.Messages) {
      for (const message of data.Messages) {
        console.log('Processing SQS message:', message.Body);
        const payload = JSON.parse(message.Body);
        // Process email or webhook logic here
        await sqs.send(new DeleteMessageCommand({
          QueueUrl: process.env.SQS_QUEUE_URL,
          ReceiptHandle: message.ReceiptHandle,
        }));
      }
    }
  }
}

pollQueue();`,
    migratedCode: `export interface Env {
  NOTIFICATIONS_QUEUE: Queue;
}

export default {
  // Native Cloudflare Worker Queue Batch Consumer
  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    console.log(\`Processing batch of \${batch.messages.length} messages on Edge Queue\`);

    for (const message of batch.messages) {
      console.log('Processing message ID:', message.id, 'Body:', message.body);
      
      // Auto-acknowledged on successful step completion!
      message.ack();
    }
  },

  // HTTP Publisher endpoint
  async fetch(request: Request, env: Env): Promise<Response> {
    const body = await request.json();
    await env.NOTIFICATIONS_QUEUE.send(body);
    return Response.json({ queued: true, timestamp: Date.now() });
  }
};`,
    wranglerConfig: `{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "migrated-sqs-consumer",
  "main": "src/index.ts",
  "compatibility_date": "2026-08-01",
  "queues": {
    "producers": [
      { "binding": "NOTIFICATIONS_QUEUE", "queue": "app-events" }
    ],
    "consumers": [
      { "queue": "app-events", "max_batch_size": 10, "max_batch_timeout": 5 }
    ]
  }
}`,
    auditNotes: [
      'Eliminated continuous long-polling loop & EC2/ECS container costs',
      'Replaced SQS manual receipt handle delete calls with native message.ack()',
      'Zero idle server costs — runs purely event-driven on Workers',
    ],
    coldStartGain: 'Continuous idle process fees ➔ $0 idle expense',
    costSavingsPercent: 90,
  },
  {
    id: 'node-fs-config',
    name: 'Legacy Node.js File System & Environment App',
    category: 'Express / Node.js',
    description: 'Node.js web application reading configuration files synchronously from disk via fs.readFileSync.',
    awsServices: ['Node.js fs module', 'Node.js path module', 'process.env'],
    cloudflareEquivalents: ['Cloudflare KV Namespace', 'Environment Bindings', 'Edge Workers AI'],
    legacyCode: `const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  if (req.url === '/api/config') {
    const configPath = path.join(__dirname, 'config.json');
    const rawData = fs.readFileSync(configPath, 'utf8');
    const config = JSON.parse(rawData);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      apiKey: process.env.MY_API_KEY,
      config,
      serverTime: new Date(),
    }));
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(8080);`,
    migratedCode: `export interface Env {
  CONFIG_KV: KVNamespace;
  MY_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/config') {
      // Replaced fs.readFileSync with ultra-fast edge KV cached lookup
      const cachedConfig = await env.CONFIG_KV.get('app_config', 'json');

      return Response.json({
        apiKey: env.MY_API_KEY,
        config: cachedConfig || { mode: 'edge', featureFlags: { newUi: true } },
        serverTime: new Date().toISOString(),
        nodeFsEmulated: false,
        cachedAtEdge: true,
      });
    }

    return new Response('Not Found', { status: 404 });
  }
};`,
    wranglerConfig: `{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "migrated-node-fs-app",
  "main": "src/index.ts",
  "compatibility_date": "2026-08-01",
  "kv_namespaces": [
    {
      "binding": "CONFIG_KV",
      "id": "app_config_kv_id"
    }
  ]
}`,
    auditNotes: [
      'Replaced synchronous disk I/O (fs.readFileSync) with Cloudflare KV edge key-value storage',
      'Replaced Node.js http.createServer with web standard fetch event format',
      'Environment variables bound directly to worker env parameter',
    ],
    coldStartGain: 'Disk I/O latency ➔ Sub-millisecond Edge KV cache lookup',
    costSavingsPercent: 70,
  }
];
