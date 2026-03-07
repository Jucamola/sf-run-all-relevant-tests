import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { TestContext } from '@salesforce/core/testSetup';
import { expect } from 'chai';
import { stubSfCommandUx } from '@salesforce/sf-plugins-core';
import { SourceTracking } from '@salesforce/source-tracking';
import ProjectListRelevantTests from '../../../../../src/commands/project/list/relevant/tests.js';
describe('project list relevant tests', () => {
  const $$ = new TestContext();
  let sfCommandStubs: ReturnType<typeof stubSfCommandUx>;
  const mockOrgId = '00D1234567890ABC';

  beforeEach(() => {
    sfCommandStubs = stubSfCommandUx($$.SANDBOX);
    // Mock the org object
    $$.setConfigStubContents('AuthInfoConfig', {
      contents: {
        accessToken: 'abc123',
        instanceUrl: 'https://test.salesforce.com',
        orgId: mockOrgId,
      },
    });
  });

  afterEach(() => {
    $$.restore();
  });

  describe('with source tracking (no deployment flags)', () => {
    it('should create SourceTracking and log org info when only target-org is provided', async () => {
      const ensureLocalTrackingStub = $$.SANDBOX.stub().resolves();
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: ensureLocalTrackingStub,
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId]);

      expect(sourceTrackingStub.calledOnce).to.be.true;
      expect(ensureLocalTrackingStub.calledOnce).to.be.true;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
      const output = sfCommandStubs.log
        .getCalls()
        .flatMap((c) => c.args)
        .join('\n');
      expect(output).to.include(`hello ${mockOrgId}`);
    });

    it('should call ensureLocalTracking to prevent race conditions', async () => {
      const ensureLocalTrackingStub = $$.SANDBOX.stub().resolves();
      $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: ensureLocalTrackingStub,
      } as unknown as SourceTracking);

      await ProjectListRelevantTests.run(['--target-org', mockOrgId]);

      expect(ensureLocalTrackingStub.calledOnce).to.be.true;
    });
  });

  describe('with deployment flags (no source tracking)', () => {
    let tempManifestPath: string;

    beforeEach(() => {
      // Create a temp manifest file for tests that need it
      tempManifestPath = path.join(os.tmpdir(), 'package.xml');
      fs.writeFileSync(tempManifestPath, '<?xml version="1.0"?><Package></Package>');
    });

    afterEach(() => {
      // Clean up temp file
      if (fs.existsSync(tempManifestPath)) {
        fs.unlinkSync(tempManifestPath);
      }
    });

    it('should NOT create SourceTracking when --manifest is provided', async () => {
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: $$.SANDBOX.stub().resolves(),
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId, '--manifest', tempManifestPath]);

      expect(sourceTrackingStub.called).to.be.false;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });

    it('should NOT create SourceTracking when --metadata is provided', async () => {
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: $$.SANDBOX.stub().resolves(),
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId, '--metadata', 'ApexClass:MyClass']);

      expect(sourceTrackingStub.called).to.be.false;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });

    it('should NOT create SourceTracking when --source-dir is provided', async () => {
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: $$.SANDBOX.stub().resolves(),
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId, '--source-dir', 'force-app']);

      expect(sourceTrackingStub.called).to.be.false;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });

    it('should handle multiple --metadata flags', async () => {
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: $$.SANDBOX.stub().resolves(),
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run([
        '--target-org',
        mockOrgId,
        '--metadata',
        'ApexClass:MyClass',
        '--metadata',
        'ApexClass:AnotherClass',
      ]);

      expect(sourceTrackingStub.called).to.be.false;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });

    it('should handle multiple --source-dir flags', async () => {
      const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: $$.SANDBOX.stub().resolves(),
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run([
        '--target-org',
        mockOrgId,
        '--source-dir',
        'force-app',
        '--source-dir',
        'my-app',
      ]);

      expect(sourceTrackingStub.called).to.be.false;
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });
  });

  describe('return value', () => {
    it('should return the correct path structure', async () => {
      const ensureLocalTrackingStub = $$.SANDBOX.stub().resolves();
      $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: ensureLocalTrackingStub,
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId]);

      expect(result).to.have.property('path');
      expect(result.path).to.be.a('string');
      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });
  });

  describe('with api-version flag', () => {
    it('should accept api-version flag along with target-org', async () => {
      const ensureLocalTrackingStub = $$.SANDBOX.stub().resolves();
      $$.SANDBOX.stub(SourceTracking, 'create').resolves({
        ensureLocalTracking: ensureLocalTrackingStub,
      } as unknown as SourceTracking);

      const result = await ProjectListRelevantTests.run(['--target-org', mockOrgId, '--api-version', '59.0']);

      expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
    });

    it('should accept api-version flag with deployment flags', async () => {
      // Create a temp manifest file
      const tempManifest = path.join(os.tmpdir(), 'package-apiversion-test.xml');
      fs.writeFileSync(tempManifest, '<?xml version="1.0"?><Package></Package>');

      try {
        const sourceTrackingStub = $$.SANDBOX.stub(SourceTracking, 'create').resolves({
          ensureLocalTracking: $$.SANDBOX.stub().resolves(),
        } as unknown as SourceTracking);

        const result = await ProjectListRelevantTests.run([
          '--target-org',
          mockOrgId,
          '--api-version',
          '59.0',
          '--manifest',
          tempManifest,
        ]);

        expect(sourceTrackingStub.called).to.be.false;
        expect(result.path).to.equal('src/commands/project/list/relevant/tests.ts');
      } finally {
        // Clean up temp file
        if (fs.existsSync(tempManifest)) {
          fs.unlinkSync(tempManifest);
        }
      }
    });
  });
});
