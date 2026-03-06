import { SfCommand, Flags } from '@salesforce/sf-plugins-core';
import { Messages } from '@salesforce/core';
import { SourceTracking } from '@salesforce/source-tracking';
// import { ForceIgnore } from '@salesforce/source-deploy-retrieve';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages('sf-run-all-relevant-tests', 'project.list.relevant.tests');

export type ProjectListRelevantTestsResult = {
  path: string;
};

const exclusiveFlags = ['manifest', 'source-dir', 'metadata', 'metadata-dir'];
const sourceFormatFlags = 'Source Format';

export default class ProjectListRelevantTests extends SfCommand<ProjectListRelevantTestsResult> {
  public static readonly summary = messages.getMessage('summary');
  public static readonly description = messages.getMessage('description');
  public static readonly examples = messages.getMessages('examples');
  public static readonly requiresProject = true;

  public static readonly flags = {
    'api-version': Flags.orgApiVersion({
      char: 'a',
      summary: messages.getMessage('flags.api-version.summary'),
      description: messages.getMessage('flags.api-version.description'),
    }),
    manifest: Flags.file({
      char: 'x',
      description: messages.getMessage('flags.manifest.description'),
      summary: messages.getMessage('flags.manifest.summary'),
      exclusive: exclusiveFlags.filter((f) => f !== 'manifest'),
      exists: true,
      helpGroup: sourceFormatFlags,
    }),
    metadata: Flags.string({
      char: 'm',
      summary: messages.getMessage('flags.metadata.summary'),
      multiple: true,
      exclusive: exclusiveFlags.filter((f) => f !== 'metadata'),
      helpGroup: sourceFormatFlags,
    }),
    'source-dir': Flags.string({
      char: 'd',
      description: messages.getMessage('flags.source-dir.description'),
      summary: messages.getMessage('flags.source-dir.summary'),
      multiple: true,
      exclusive: exclusiveFlags.filter((f) => f !== 'source-dir'),
      helpGroup: sourceFormatFlags,
    }),
    'target-org': Flags.requiredOrg(),
  };

  public async run(): Promise<ProjectListRelevantTestsResult> {
    const { flags } = await this.parse(ProjectListRelevantTests);

    const deploySpecified = [flags.manifest, flags.metadata, flags['source-dir']].some((f) => f !== undefined);
    // const forceIgnore = ForceIgnore.findAndCreate(this.project!.getDefaultPackage().path);

    const stl = deploySpecified
      ? undefined
      : await SourceTracking.create({
          org: flags['target-org'],
          project: this.project!,
        });

    if (stl) {
      // This helps prevent a race condition when the status is being generated for the first time
      await stl.ensureLocalTracking();
    }

    /* const [componentSet, filesWithConflicts] = await Promise.all([
      buildComponentSet({ ...flags, 'target-org': flags['target-org'].getUsername() }, stl),
      getConflictFiles(stl, flags['ignore-conflicts']),
    ]); */

    this.log(`hello ${flags['target-org'].getOrgId()} from src/commands/project/list/relevant/tests.ts`);
    return {
      path: 'src/commands/project/list/relevant/tests.ts',
    };
  }
}
