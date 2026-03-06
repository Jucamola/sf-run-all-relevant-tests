import { SfCommand, Flags } from '@salesforce/sf-plugins-core';
import { Messages } from '@salesforce/core';

Messages.importMessagesDirectoryFromMetaUrl(import.meta.url);
const messages = Messages.loadMessages('sf-run-all-relevant-tests', 'project.list.relevant.tests');

export type ProjectListRelevantTestsResult = {
  path: string;
};

export default class ProjectListRelevantTests extends SfCommand<ProjectListRelevantTestsResult> {
  public static readonly summary = messages.getMessage('summary');
  public static readonly description = messages.getMessage('description');
  public static readonly examples = messages.getMessages('examples');

  public static readonly flags = {
    name: Flags.string({
      summary: messages.getMessage('flags.name.summary'),
      description: messages.getMessage('flags.name.description'),
      char: 'n',
      required: false,
    }),
  };

  public async run(): Promise<ProjectListRelevantTestsResult> {
    const { flags } = await this.parse(ProjectListRelevantTests);

    const name = flags.name ?? 'world';
    this.log(`hello ${name} from src/commands/project/list/relevant/tests.ts`);
    return {
      path: 'src/commands/project/list/relevant/tests.ts',
    };
  }
}
