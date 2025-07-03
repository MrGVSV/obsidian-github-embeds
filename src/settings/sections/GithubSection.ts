import { sanitizeHTMLToDom, Setting, TextComponent } from 'obsidian';
import { BaseSection } from './BaseSection';
import styles from './GithubSection.module.scss';

export class GithubSection extends BaseSection {
	private addOrganizationInputEl: TextComponent;
	private organizationTokenInputMap: Map<string, TextComponent> = new Map();
	private organizationTokenSettingMap: Map<string, Setting> = new Map();

	protected title(): string | undefined {
		return 'GitHub';
	}
	protected onload() {
		this.organizationTokenInputMap = new Map();
		this.organizationTokenSettingMap = new Map();
		this.createTokenSetting();
		this.createOrganizationTokenSetting();
	}

	private createTokenSetting() {
		const { containerEl, plugin } = this;

		const desc = new DocumentFragment();
		desc.append(
			sanitizeHTMLToDom(`
			Used to authenticate with the GitHub API. Create one <a href="https://github.com/settings/tokens?type=beta">here</a>.
			<br/>
			<br/>
			In order for this plugin to work properly with private repositories, the token must have at least the following permissions:
			<ul>
				<li class="${styles.perm}">
					<span class="${styles.permTitle}">Contents</span> <span class="${styles.permReadonly}">(Read-only)</span>
				</li>
				<li class="${styles.perm}">
					<span class="${styles.permTitle}">Issues</span> <span class="${styles.permReadonly}">(Read-only)</span>
				</li>
				<li class="${styles.perm}">
					<span class="${styles.permTitle}">Pull requests</span> <span class="${styles.permReadonly}">(Read-only)</span>
				</li>
			</ul>
		`),
		);

		let tokenInput: HTMLInputElement | null = null;

		new Setting(containerEl)
			.setName('GitHub personal access token')
			.setDesc(desc)
			.addText((text) => {
				tokenInput = text.inputEl;
				text.inputEl.type = 'password';

				text.setPlaceholder('Enter your token')
					.setValue(plugin.settings.githubToken ?? '')
					.onChange(async (value) => {
						const token = value.trim();
						await plugin.modifySettings((settings) => {
							settings.githubToken = token ? token : undefined;
						});
					});
			})
			.addExtraButton((button) => {
				const toggleButton = (isTokenHidden: boolean) => {
					button
						.setIcon(isTokenHidden ? 'eye' : 'eye-off')
						.setTooltip(isTokenHidden ? 'Show token' : 'Hide token');
				};

				toggleButton(true);

				button.onClick(() => {
					if (!tokenInput) {
						return;
					}

					if (tokenInput.type === 'password') {
						tokenInput.type = 'text';
						toggleButton(false);
					} else {
						tokenInput.type = 'password';
						toggleButton(true);
					}
				});
			});
	}

	private addGithubOrganizationTokenSetting(organization: string, token: string) {
		const { containerEl, plugin } = this;

		const organizationTokenInputMap = this.organizationTokenInputMap;

		return new Setting(containerEl)
			.setName(organization)
			.addText((text) => {
				organizationTokenInputMap.set(organization, text);
				text.inputEl.type = 'password';

				text.setPlaceholder('Enter your token')
					.setValue(token ?? '')
					.onChange(async (value) => {
						const token = value.trim();
						plugin.modifySettings((settings) => {
							settings.organizationGithubToken = {
								...settings.organizationGithubToken,
								[organization]: token,
							};
							this.refreshDisplay();
						});
					});
			})
			.addExtraButton((button) => {
				const toggleButton = (isTokenHidden: boolean) => {
					button
						.setIcon(isTokenHidden ? 'eye' : 'eye-off')
						.setTooltip(isTokenHidden ? 'Show token' : 'Hide token');
				};

				toggleButton(true);

				button.onClick(() => {
					const tokenInput = organizationTokenInputMap.get(organization);
					if (!tokenInput) {
						return;
					}

					if (tokenInput.inputEl.type === 'password') {
						tokenInput.inputEl.type = 'text';
						toggleButton(false);
					} else {
						tokenInput.inputEl.type = 'password';
						toggleButton(true);
					}
				});
			})
			.addExtraButton((button) => {
				button.setIcon('trash').setTooltip('Remove organization');

				button.onClick(() => {
					plugin.modifySettings((settings) => {
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						const { [organization]: deletedOrganizationToken, ...rest } =
							settings.organizationGithubToken ?? {};
						settings.organizationGithubToken = rest;

						this.refreshDisplay();
					});
				});
			});
	}

	private createOrganizationTokenSetting() {
		const { containerEl, plugin } = this;

		new Setting(containerEl)
			.setName('GitHub organization access token')
			.addText((text) => {
				text.inputEl.type = 'text';
				this.addOrganizationInputEl = text;
				text.setPlaceholder('Organization name');
			})
			.addButton((button) => {
				button.setButtonText('Add organization').onClick(() => {
					const name = this.addOrganizationInputEl.getValue();
					if (!name) {
						return;
					}

					plugin.modifySettings((settings) => {
						settings.organizationGithubToken = {
							...settings.organizationGithubToken,
							[name]: '',
						};
					});
					this.addOrganizationInputEl.setValue('');
					this.refreshDisplay();
				});
			});

		this.listOrganizationTokensSetting();
	}

	private cleanupOrganizationTokenSetting() {
		this.organizationTokenSettingMap.forEach((setting) => {
			setting.clear();
		});
		this.organizationTokenInputMap.clear();
	}

	private listOrganizationTokensSetting() {
		const { plugin } = this;

		this.cleanupOrganizationTokenSetting();
		const allOrganizationGithubTokens = Object.entries(plugin.settings.organizationGithubToken ?? {});

		allOrganizationGithubTokens.forEach(([organization, token]) => {
			const organizationTokenSetting = this.addGithubOrganizationTokenSetting(organization, token);
			this.organizationTokenSettingMap.set(organization, organizationTokenSetting);
		});
	}
}
