import { App, PluginSettingTab } from 'obsidian';
import GithubEmbedsPlugin from '../main';
import { DisclaimerSection, FileSection, GithubSection, IssueSection, SupportSection } from './sections';

export class GitHubEmbedsSettingsTab extends PluginSettingTab {
	constructor(
		app: App,
		public plugin: GithubEmbedsPlugin,
	) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new DisclaimerSection(this, () => this.display());
		new GithubSection(this, () => this.display());
		new IssueSection(this, () => this.display());
		new FileSection(this, () => this.display());
		new SupportSection(this, () => this.display());
	}
}
