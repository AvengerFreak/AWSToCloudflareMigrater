import { describe, it, expect } from 'vitest';
import { auditLegacyCode, generateWranglerConfig } from '../lib/migrationEngine';
import { LEGACY_PRESETS } from '../data/presets';

describe('Cloudflare Migration Engine Tests', () => {
  it('should audit Express + AWS S3 code correctly', () => {
    const preset = LEGACY_PRESETS[0]; // Express + S3
    const audit = auditLegacyCode(preset.legacyCode);

    expect(audit.awsServices).toContain('AWS S3 (Object Storage)');
    expect(audit.cloudflareServices).toContain('Cloudflare R2');
    expect(audit.refactoringTasks.length).toBeGreaterThan(0);
  });

  it('should audit AWS Lambda + DynamoDB code correctly', () => {
    const preset = LEGACY_PRESETS[1]; // Lambda + DynamoDB
    const audit = auditLegacyCode(preset.legacyCode);

    expect(audit.awsServices).toContain('AWS DynamoDB');
    expect(audit.cloudflareServices).toContain('Cloudflare D1 / KV');
  });

  it('should generate valid wrangler.json structure for detected bindings', () => {
    const sampleS3Code = `const { S3Client } = require('@aws-sdk/client-s3');`;
    const configStr = generateWranglerConfig(sampleS3Code);
    const configObj = JSON.parse(configStr);

    expect(configObj.name).toBe('migrated-cloudflare-worker');
    expect(configObj.r2_buckets).toBeDefined();
    expect(configObj.r2_buckets[0].binding).toBe('MY_BUCKET');
  });

  it('should detect SQS, fs, and generic fallback paths', () => {
    const sqsAudit = auditLegacyCode(`const { SQSClient } = require('@aws-sdk/client-sqs'); const message = await sqs.send(new ReceiveMessageCommand());`);
    expect(sqsAudit.awsServices).toContain('AWS SQS');
    expect(sqsAudit.cloudflareServices).toContain('Cloudflare Queues');

    const fsAudit = auditLegacyCode(`const fs = require('fs'); fs.readFileSync('config.json');`);
    expect(fsAudit.awsServices).toContain('Node.js fs module');
    expect(fsAudit.cloudflareServices).toContain('Cloudflare KV / R2');

    const genericAudit = auditLegacyCode(`function hello() { return 'world'; }`);
    expect(genericAudit.awsServices).toContain('Generic AWS Lambda / Node.js API');
    expect(genericAudit.cloudflareServices).toContain('Cloudflare Worker');
  });

  it('should generate wrangler bindings for D1, KV, and queue mappings', () => {
    const d1Config = JSON.parse(generateWranglerConfig(`const AWS = require('aws-sdk'); const docClient = new AWS.DynamoDB.DocumentClient();`));
    expect(d1Config.d1_databases[0].binding).toBe('DB');

    const kvConfig = JSON.parse(generateWranglerConfig(`const fs = require('fs'); fs.readFileSync('config.json');`));
    expect(kvConfig.kv_namespaces[0].binding).toBe('MY_KV');

    const queueConfig = JSON.parse(generateWranglerConfig(`const { SQSClient } = require('@aws-sdk/client-sqs');`));
    expect(queueConfig.queues.producers[0].binding).toBe('MY_QUEUE');
  });

  it('should have 4 predefined real-world legacy presets available', () => {
    expect(LEGACY_PRESETS.length).toBe(4);
    expect(LEGACY_PRESETS.map(p => p.id)).toEqual([
      'express-s3',
      'lambda-dynamodb',
      'sqs-consumer',
      'node-fs-config'
    ]);
  });
});
